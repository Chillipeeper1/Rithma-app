import os
import time
import base64
import requests
import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from pathlib import Path
import random


app = FastAPI()
BASE_DIR = Path(__file__).resolve().parent.parent

ENV_PATH = BASE_DIR / ".env"

load_dotenv(dotenv_path=ENV_PATH)
print(f"Cargando variables de entorno desde: {ENV_PATH}")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://192.168.0.10:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

#Spotify API credentials from environment variables
SPOTIFY_CLIENT_ID = os.getenv("SPOTIFY_CLIENT_ID")
SPOTIFY_CLIENT_SECRET = os.getenv("SPOTIFY_CLIENT_SECRET")
SPOTIFY_TOKEN_URL = "https://accounts.spotify.com/api/token"
SPOTIFY_API_URL = "https://api.spotify.com/v1"
HF_API_TOKEN = os.getenv("HF_API_TOKEN")


#cache for Spotify token
_spotify_token = None
_spotify_token_expires_at = 0

# Mapping emotions to clusters (basic spotify rules)
EMOTION_RULES = {
    "pos": "seed_genres=pop,dance&target_valence=0.8&target_energy=0.7",
    "neu": "seed_genres=pop,rock&target_valence=0.5&target_energy=0.5",
    "neg": "seed_genres=acoustic,blues&target_valence=0.2&target_energy=0.3"
}

# default rule if emotion not found
DEFAULT_RULE = "seed_genres=pop,rock&target_valence=0.5&target_energy=0.6"

# Function to get Spotify token
def get_spotify_token():
    global _spotify_token, _spotify_token_expires_at

    if _spotify_token is None or time.time() > _spotify_token_expires_at - 300:
        print("Fetching new Spotify token...")
        print(f"CLIENT_ID existe: {bool(SPOTIFY_CLIENT_ID)}")
        print(f"CLIENT_SECRET existe: {bool(SPOTIFY_CLIENT_SECRET)}")

        auth_string = f"{SPOTIFY_CLIENT_ID}:{SPOTIFY_CLIENT_SECRET}"
        auth_bytes = auth_string.encode('utf-8')
        auth_base64 = str(base64.b64encode(auth_bytes), "utf-8")

        headers = {
            "Authorization": f"Basic {auth_base64}",
            "Content-Type": "application/x-www-form-urlencoded"
        }
        data = {
            "grant_type": "client_credentials"
        }

        response = requests.post(SPOTIFY_TOKEN_URL, headers=headers, data=data)
        if response.status_code != 200:
            try:
                error_details = response.json()
            except requests.exceptions.JSONDecodeError:
                error_details = {"error_text": response.text}

            print(f"Error fetching Spotify token: {error_details}")
            return None

        token_data = response.json()
        _spotify_token = token_data["access_token"]
        _spotify_token_expires_at = time.time() + token_data["expires_in"]
        print(f"Token obtained successfully. Expires in: {token_data['expires_in']} seconds")

    return _spotify_token


# Spotify API usage

def get_spotify_recommendation_by_search(emotion: str):
    """Gets a Spotify track recommendation based on emotion using search API."""
    token = get_spotify_token()
    if token is None:
        return {"error": "Unable to get Spotify token"}

    headers = {"Authorization": f"Bearer {token}"}

    # Mapping emotions to search terms
    search_terms = {
        "pos": ["happy upbeat", "energetic dance", "cheerful pop", "feel good", "party music"],
        "neu": ["chill relax", "ambient calm", "mellow indie", "peaceful instrumental", "lounge"],
        "neg": ["sad melancholy", "emotional ballad", "heartbreak acoustic", "rainy day", "somber blues"]
    }

    terms_list = search_terms.get(emotion.lower(), ["chill"])
    query = random.choice(terms_list)

    offset = random.randint(0, 50)

    url = f"{SPOTIFY_API_URL}/search?q={query}&type=track&limit=10&offset={offset}"

    print(f"Searching with query: '{query}', offset: {offset}")
    response = requests.get(url, headers=headers)

    if response.status_code != 200:
        print(f"Error searching on Spotify: {response.status_code}")
        return {"error": "Spotify search error"}

    tracks = response.json().get("tracks", {}).get("items", [])

    if tracks:
        return [random.choice(tracks)]

    return {"error": "No tracks found"}


def get_spotify_recommendation(rule_string: str):
    token = get_spotify_token()
    if token is None:
        return {"error": "Unable to get Spotify token"}

    headers = {"Authorization": f"Bearer {token}"}
    url = f"{SPOTIFY_API_URL}/recommendations?{rule_string}&limit=1"

    response = requests.get(url, headers=headers)

    if response.status_code != 200:
        try:
            error_details = response.json()
        except requests.exceptions.JSONDecodeError:
            error_details = {
                "error_text": response.text,
                "status_code": response.status_code,
                "url": url
            }

        print(f"Error on Spotify API (recom): Status {response.status_code}")
        print(f"URL: {url}")
        print(f"Details: {error_details}")
        return {"error": "Spotify API error", "details": error_details}

    return response.json().get("tracks", [])


# HF API usage
def get_emotion_from_text(user_text: str):
    if not HF_API_TOKEN:
        return {"error": "HF API key not set"}
    url = "https://router.huggingface.co/hf-inference/models/finiteautomata/beto-sentiment-analysis"
    headers = {
        "Authorization": f"Bearer {HF_API_TOKEN}"
    }

    payload = {
        "inputs": user_text,
        "options": {"wait_for_model": True}
    }
    print(f"Fetching emotion text from HF API: {user_text}")

    response = requests.post(url, headers=headers, json=payload)
    if response.status_code != 200:
        print(f"Error from HF API: {response.text}")
        return {"error": f"HF API error: {response.json()}"}

    try:
        data = response.json()
        print(f"Complete response from HF: {data}")  # DEBUG

        top_emotion = data[0][0]["label"]
        top_score = data[0][0]["score"]

        print(f"Top emotion: {top_emotion} with score {top_score}")
        return top_emotion
    except (KeyError, IndexError) as e:
        print(f"Error parsing response: {e}, Data: {data}")
        return {"error": f"Error parsing HF API response: {e}"}
# Endpoint to get track info

@app.get("/available-genres")
def get_available_genres():
    """Endpoint to get available genre seeds from Spotify"""
    token = get_spotify_token()
    if not token:
        return {"error": "Spotify token unavailable"}

    headers = {"Authorization": f"Bearer {token}"}
    url = f"{SPOTIFY_API_URL}/recommendations/available-genre-seeds"

    print(f"Trying to get genres from: {url}")
    response = requests.get(url, headers=headers)

    print(f"Status code: {response.status_code}")
    print(f"Response text: {response.text[:500]}")  # first 500 chars

    if response.status_code == 200:
        return response.json()

    return {
        "error": "Error obtaining genres",
        "status_code": response.status_code,
        "details": response.text,
        "url": url
    }


@app.get("/test-spotify")
def test_spotify():
    """Endpoint to test Spotify API connectivity"""
    token = get_spotify_token()
    if not token:
        return {"error": "Spotify token unavailable"}

    headers = {"Authorization": f"Bearer {token}"}

    # try a simple search query
    test_url = f"{SPOTIFY_API_URL}/search?q=happy&type=track&limit=1"
    print(f"Testing Spotify API with: {test_url}")

    response = requests.get(test_url, headers=headers)

    return {
        "status_code": response.status_code,
        "success": response.status_code == 200,
        "response_preview": response.text[:500] if response.status_code != 200 else "OK",
        "test_url": test_url
    }


@app.post("/recommend")
def getRecommendations(data: dict):
    user_text = data.get("text")
    if not user_text:
        return {"error": "No text provided"}
    print(f"Petition received from: '{user_text}'")

    emotion = get_emotion_from_text(user_text)

    if isinstance(emotion, dict) and "error" in emotion:
        print(f"Error obtained in: {emotion}")
        return emotion
    print(f"Detected emotion: {emotion}")

    # try to get recommendation from Spotify
    print(f"Using Spotify to get recommendation for emotion: {emotion}")
    tracks = get_spotify_recommendation_by_search(emotion)

    # if search fails, use recommendations API
    if isinstance(tracks, dict) and "error" in tracks:
        print(f"search failed, using recommendations API. Error: {tracks['error']}")
        rule_string = EMOTION_RULES.get(emotion.lower(), DEFAULT_RULE)
        print(f"Using Spotify rules: {rule_string}")
        tracks = get_spotify_recommendation(rule_string)

    if not tracks or isinstance(tracks, dict):
        print(f"Error or no tracks were found: {tracks}")
        return {"error": "No recommendations found"}


    song_data = tracks[0]

    print(f"Recommended song: {song_data.get('name')} from {song_data.get('artists')[0].get('name')}")

    try:
        response_to_frontend = {
            "song_name": song_data.get("name"),
            "artist": song_data.get("artists")[0].get("name"),
            "album_art_url": song_data.get("album").get("images")[0].get("url") if song_data.get("album").get("images") else None,
            "preview_url": song_data.get("preview_url"),
            "spotify_url": song_data.get("external_urls", {}).get("spotify")
        }
        return response_to_frontend

    except Exception as e:
        print(f"Error formatting data from Spotify: {e}")
        return {"error": "Song data could not be formatted"}
