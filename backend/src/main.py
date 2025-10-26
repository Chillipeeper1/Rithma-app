import os
import time
import base64
import requests
import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from pathlib import Path


app = FastAPI()
BASE_DIR = Path(__file__).resolve().parent.parent

# Esta es la ruta completa a tu archivo .env
ENV_PATH = BASE_DIR / ".env"

# Carga el archivo .env desde esa ruta exacta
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

# Load song database
try:
    song_db = pd.read_parquet("./songs_with_clusters.parquet")
    print("Song database loaded successfully.")
except:
    print("There is no song database available.")
    song_db = pd.DataFrame()

# Mapping emotions to clusters
EMOTION_CLUSTER_MAP = {
 "pos" : 0,
 "neu" : 9,
 "neg" : 1,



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
            print(f"Error fetching Spotify token: {response.json()}")
            return None

        token_data = response.json()
        _spotify_token = token_data["access_token"]
        _spotify_token_expires_at = time.time() + token_data["expires_in"]  # FIX

    return _spotify_token


# Spotify API usage

def get_track_info(track_id: str):
    token = get_spotify_token()
    if token is None:
        return {"error": "Unable to get Spotify token"}

    headers = {
        "Authorization": f"Bearer {token}"
    }
    url = f"{SPOTIFY_API_URL}/tracks/{track_id}"

    response = requests.get(url, headers=headers)

    if response.status_code != 200:
        return {"error": f"Spotify API error: {response.json()}"}

    return response.json()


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
        print(f"Error de HF API: {response.text}")
        return {"error": f"HF API error: {response.json()}"}

    try:
        data = response.json()
        print(f"Respuesta completa de HF: {data}")  # DEBUG

        top_emotion = data[0][0]["label"]
        top_score = data[0][0]["score"]

        print(f"Top emotion: {top_emotion} with score {top_score}")
        return top_emotion
    except (KeyError, IndexError) as e:
        print(f"Error parseando respuesta: {e}, Data: {data}")
        return {"error": f"Error parsing HF API response: {e}"}
# Endpoint to get track info

@app.post("/recommend")
def getRecommendations(data: dict):
    user_text = data.get("text")
    if not user_text:
        return {"error": "No text provided"}
    print(f"Petición de recomendación recibida para: '{user_text}'")
    print(f"Fetching emotion text from HF API: {user_text}")

    emotion = get_emotion_from_text(user_text)

    if isinstance(emotion, dict) and "error" in emotion:
        print(f"Error obteniendo emoción: {emotion}")
        return emotion
    print(f"Detected emotion: {emotion}")
    print(f"La emoción final es: {emotion}")

    target_cluster = EMOTION_CLUSTER_MAP.get(emotion.lower(), DEFAULT_CLUSTER_ID)
    print(f"Target cluster: {target_cluster}")

    if song_db.empty:
        return {"error": "Song database is not available."}

    possible_songs = song_db[song_db['cluster'] == target_cluster]

    if possible_songs.empty:
        print(f"No se encontraron canciones para el cluster {target_cluster}, usando todas las canciones")
        possible_songs = song_db

    recommended_songs = possible_songs.sample(n=1).iloc[0]
    track_id = recommended_songs['track_id']
    print(f"Track ID: {track_id} (Name: {recommended_songs['track_name']}, Artist: {recommended_songs['artists']})")
    print(f"Buscando detalles para el Track ID: {track_id}")

    song_data = get_track_info(track_id)

    # Verificar si hay error en la respuesta de Spotify
    if "error" in song_data:
        print(f"Error al obtener datos de Spotify: {song_data}")
        return song_data

    try:
        response_to_frontend = {
            "song_name": song_data.get("name"),
            "artist": song_data.get("artists")[0].get("name"),
            "album_art_url": song_data.get("album").get("images")[0].get("url"),
            "preview_url": song_data.get("preview_url")
        }
        return response_to_frontend

    except Exception as e:
        print(f"Error al formatear datos de Spotify: {e}")
        return {"error": "No se pudieron procesar los datos de la canción"}



