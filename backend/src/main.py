import os
import time
import base64
import requests
import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

app = FastAPI()
load_dotenv(dotenv_path='../.env')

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
HF_API_KEY = os.getenv("HF_API_KEY")

#cache for Spotify token
_spotify_token = None
_spotify_token_expires_at = 0

# Load song database
try:
    song_db = pd.read_csv("songs_with_clusters.parquet")
except:
    print("There is no song database available.")
    song_db = pd.DataFrame()

# Mapping emotions to clusters
EMOTION_CLUSTER_MAP = {
 "joy" : 0,
  "sadness" : 1,
 "anger" : 17,
 "relaxed": 9,
 "energetic": 17,
  "inspired": 15,
}

DEFAULT_CLUSTER_ID = 0


def get_spotify_token():
    global _spotify_token, _spotify_token_expires_at

    if _spotify_token is None or time.time() > _spotify_token_expires_at - 300:
        print("Fetching new Spotify token...")

        auth_string = f"{SPOTIFY_CLIENT_ID}:{SPOTIFY_CLIENT_SECRET}"
        auth_bytes = auth_string.encode('utf-8')
        auth_base64 = str(base64.b64encode(auth_bytes) , "utf-8")

        headers = {
            "Authorization": f"Basic {auth_base64}",
            "Content-Type": "application/x-www-form-urlencoded"
        }
        data = {
            "grant_type": "client_credentials"
        }

        response = requests.post(SPOTIFY_TOKEN_URL, headers=headers, data=data)
        if response.status_code != 200:
            print(f"Error fetching Spotify token: {response.json()}")
            return None

        token_data = response.json()
        _spotify_token = token_data["access_token"]
        spotify_expires_in = time.time() + token_data["expires_in"]

    return _spotify_token


# Spotify API usage

def get_track_info(track_id: str):
    token = get_spotify_token()
    if token is None:
        return {"error": "Unable to get Spotify token"}

    headers = {
        "Authorization": f"Bearer {token}"
    }
    url = f"{SPOTIFY_API_URL}/track/{track_id}"

    response = requests.get(url, headers=headers)

    if response.status_code != 200:
        return {"error": f"Spotify API error: {response.json()}"}

    return response.json()
# HF API usage
def get_emotion_from_text(user_text: str):
    if not HF_API_KEY:
        return {"error": "HF API key not set"}
    url = "http://googleusercontent.com/huggingface.co/3"
    headers = {
        "Authorization": f"Bearer {HF_API_KEY}"
    }

    payload = {
        "inputs": user_text,
        "options": {"wait_for_model": True}
    }
    print(f"Fetching emotion text from HF API: {user_text}")

    response = requests.post(url, headers=headers, json=payload)
    if response.status_code != 200:
        return {"error": f"HF API error: {response.json()}"}

    try:
        data = response.json()

        top_emotion = data[0][0]["label"]
        top_score = data[0][0]["score"]

        print(f"Top emotion: {top_emotion} with score {top_score}")
        return top_emotion
    except (KeyError, IndexError) as e:
        return {"error": f"Error parsing HF API response: {e}"}
# Endpoint to get track info

@app.post("/recommend")
def getRecommendations(data: dict):
    user_text = data.get("text")
    if not user_text:
        return {"error": "No text provided"}

    print(f"Fetching emotion text from HF API: {user_text}")

    emotion = get_emotion_from_text(user_text)

    if isinstance(emotion, dict) and "error" in emotion:
        return emotion
    print(f"Detected emotion: {emotion}")

