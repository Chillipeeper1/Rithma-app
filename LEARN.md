#  Learning Guide - RITHMA

A comprehensive guide to understand how RITHMA works and the technologies behind it.

---

## What is RITHMA?

RITHMA is an **emotion-based music recommendation system** that:
1. Analyzes your emotions from text input
2. Maps those emotions to audio features
3. Recommends Spotify tracks that match your mood

**Example Flow:**
```
User: "I'm feeling sad today" 
→ AI detects: "Negative emotion" 
→ System generates: Low valence + Low energy 
→ Spotify returns: Sad acoustic songs
```

---

## System Architecture

```
┌─────────────────┐
│   User Input    │ "I'm feeling happy today"
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  React Frontend │ (TypeScript + Vite)
└────────┬────────┘
         │ HTTP POST /recommend
         ▼
┌─────────────────┐
│  FastAPI Backend│ (Python)
└────────┬────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌─────────┐ ┌──────────┐
│Hugging  │ │ Spotify  │
│Face API │ │   API    │
└─────────┘ └──────────┘
    │           │
    └─────┬─────┘
          ▼
    ┌──────────┐
    │ Response │
    │  {song}  │
    └──────────┘
```

---

## Machine Learning Component

### The Problem
**How do we match human emotions to music?**

### The Solution: K-Means Clustering

We analyzed **14,306 songs** from the [FMA (Free Music Archive) dataset](https://github.com/mdeff/fma) using their audio features:

#### Audio Features Analyzed:
- **Valence** (0-1): Musical positiveness (happy vs sad)
- **Energy** (0-1): Intensity and activity
- **Danceability** (0-1): How suitable for dancing
- **Acousticness** (0-1): Acoustic vs electronic
- **Tempo** (BPM): Speed of the song
- **Speechiness** (0-1): Presence of spoken words
- **Liveness** (0-1): Live performance vs studio
- **Instrumentalness** (0-1): Vocals vs instrumental

### K-Means Process:

```python
# 1. Load dataset
df = pd.read_csv('raw_echonest.csv')

# 2. Normalize features (StandardScaler)
scaler = StandardScaler()
X_scaled = scaler.fit_transform(df[audio_features])

# 3. Train K-Means model (k=7)
kmeans = KMeans(n_clusters=7, random_state=42)
clusters = kmeans.fit_predict(X_scaled)

# 4. Analyze cluster profiles
cluster_profiles = df.groupby('cluster').mean()

# 5. Map clusters to emotions
# Example: Cluster 3 has low valence + low energy = "sadness"
```

### 7 Discovered Clusters:

| Cluster | Profile | Mapped Emotions |
|---------|---------|-----------------|
| 0 | High valence, moderate energy | Happiness, Surprise |
| 1 | High energy, moderate valence | Rage, Energetic |
| 2 | Low energy, low valence | Fear, Chill |
| 3 | Very low valence, low energy | Sadness |
| 4 | Moderate all features | Default |
| 5 | High danceability | Happiness |
| 6 | High speechiness | Special cases |

### Why This Approach?

 , **No trained model files needed** - Just rules extracted from research
 , **Uses Spotify's catalog** - Access to 90M+ songs, not limited to training data
 , **Fresh recommendations** - New songs automatically included
 , **Transparent** - Understandable audio feature mappings

---

##  Technologies Used

### Backend (Python)

#### **FastAPI** - Web Framework
```python
from fastapi import FastAPI
app = FastAPI()

@app.post("/recommend")
def get_recommendations(data: dict):
    # Handle recommendation logic
    pass
```

**Why FastAPI?**
- Fast and modern
- Automatic API documentation (Swagger UI)
-  Built-in data validation
- Native async support

#### **Hugging Face Transformers** - Emotion Detection
```python
import requests

HF_API_URL = "https://api-inference.huggingface.co/models/..."
response = requests.post(HF_API_URL, json={"inputs": user_text})
emotion = response.json()[0][0]['label']  # 'POS', 'NEU', 'NEG'
```

**Model Used:** Pre-trained sentiment analysis model
- Classifies text into: Positive (POS), Neutral (NEU), Negative (NEG)
- No local model needed - cloud API

#### **Spotify Web API** - Music Recommendations
```python
# 1. Get access token (OAuth 2.0 Client Credentials)
token = get_spotify_token()

# 2. Request recommendations with audio features
url = "https://api.spotify.com/v1/recommendations"
params = "seed_genres=pop,dance&target_valence=0.8&target_energy=0.7"
response = requests.get(url, headers={"Authorization": f"Bearer {token}"})
```

**Two Approaches:**
1. **Search API** (Primary): `GET /search?q=happy&type=track`
2. **Recommendations API** (Fallback): `GET /recommendations?seed_genres=...`

### Frontend (React + TypeScript)

#### **React** - UI Library
```tsx
const Chat: React.FC = () => {
  const [input, setInput] = useState('');
  const [song, setSong] = useState(null);

  const handleSubmit = async () => {
    const response = await fetch('http://localhost:8000/recommend', {
      method: 'POST',
      body: JSON.stringify({ text: input })
    });
    const data = await response.json();
    setSong(data);
  };

  return <div>{/* UI components */}</div>;
};
```

#### **Vite** - Build Tool
- Lightning-fast Hot Module Replacement (HMR)
-  Optimized production builds
-  Zero-config TypeScript support

#### **TypeScript** - Type Safety
```typescript
interface Song {
  song_name: string;
  artist: string;
  album_art_url: string;
  preview_url: string | null;
}
```

---

##  Complete Request Flow

### Step-by-Step Example:

**User Input:** "I'm feeling sad today"

####  Frontend → Backend
```http
POST http://localhost:8000/recommend
Content-Type: application/json

{
  "text": "I'm feeling sad today"
}
```

####  Backend → Hugging Face API
```python
# Detect emotion
emotion_result = get_emotion_from_text("I'm feeling sad today")
# Returns: "NEG" (Negative)
```

####  Backend: Map Emotion → Audio Features
```python
EMOTION_RULES = {
    "neg": "seed_genres=sad,acoustic&target_valence=0.2&target_energy=0.3"
}

rule = EMOTION_RULES["neg"]
# Result: "seed_genres=sad,acoustic&target_valence=0.2&target_energy=0.3"
```

####  Backend → Spotify API
```python
# Primary: Search API
url = "https://api.spotify.com/v1/search"
params = "?q=sad+melancholy&type=track&limit=10"

# Fallback: Recommendations API
url = "https://api.spotify.com/v1/recommendations"
params = "?seed_genres=sad,acoustic&target_valence=0.2&target_energy=0.3"
```

####  Backend → Frontend
```json
{
  "song_name": "Someone Like You",
  "artist": "Adele",
  "album_art_url": "https://i.scdn.co/image/...",
  "preview_url": "https://p.scdn.co/mp3-preview/..."
}
```

####  Frontend: Display Song
```tsx
<div className="song-card">
  <img src={song.album_art_url} alt={song.song_name} />
  <h2>{song.song_name}</h2>
  <p>{song.artist}</p>
  {song.preview_url && <audio controls src={song.preview_url} />}
</div>
```

---

##  Key Concepts to Understand

### 1. **Emotion Detection (NLP)**
- Uses pre-trained transformer models
- Sentiment analysis: Text → Emotion label
- No training needed - leverage existing models

### 2. **Audio Features as Emotion Proxies**
- **High valence** ≈ Happy music
- **Low valence + Low energy** ≈ Sad music
- **High energy + High tempo** ≈ Energetic/Rage music

### 3. **API Integration**
- **RESTful APIs**: HTTP requests with JSON
- **OAuth 2.0**: Spotify authentication
- **API Keys**: Hugging Face token

### 4. **Environment Variables**
- Keep secrets out of code
- Use `.env` files (never commit!)
- Load with `python-dotenv`

### 5. **CORS (Cross-Origin Resource Sharing)**
```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Frontend URL
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

##  Learning Resources

### For Beginners:

#### Python & FastAPI
- [FastAPI Official Tutorial](https://fastapi.tiangolo.com/tutorial/)
- [Python for Beginners](https://www.python.org/about/gettingstarted/)

#### React & TypeScript
- [React Documentation](https://react.dev/learn)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

#### Machine Learning Basics
- [K-Means Clustering Explained](https://scikit-learn.org/stable/modules/clustering.html#k-means)
- [Audio Features for Music Analysis](https://developer.spotify.com/documentation/web-api/reference/get-audio-features)

### For Advanced Users:

#### APIs
- [Spotify Web API Reference](https://developer.spotify.com/documentation/web-api)
- [Hugging Face API Docs](https://huggingface.co/docs/api-inference)

#### ML Research
- [FMA: A Dataset For Music Analysis (Paper)](https://arxiv.org/abs/1612.01840)
- [Music Information Retrieval](https://musicinformationretrieval.com/)

---

##  Experiments to Try

### Beginner:
1. **Change emotion rules**: Modify `EMOTION_RULES` in `main.py`
2. **Add new genres**: Try different Spotify genres
3. **Adjust audio features**: Change `target_valence`, `target_energy` values

### Intermediate:
1. **Add new emotions**: Expand beyond POS/NEU/NEG
2. **Implement caching**: Store recent recommendations
3. **Add user preferences**: Let users filter by genre

### Advanced:
1. **Train custom emotion model**: Fine-tune transformer for better detection
2. **A/B test rules**: Compare different emotion mappings
3. **Collect feedback**: Build user preference learning system

---

##  What You'll Learn From This Project

### Technical Skills:
- ✅ Full-stack web development (React + FastAPI)
- ✅ RESTful API design and integration
- ✅ Machine Learning fundamentals (K-Means)
- ✅ Data analysis with Python (pandas, scikit-learn)
- ✅ OAuth 2.0 authentication
- ✅ Environment variable management
- ✅ Git version control and collaboration

### Concepts:
- ✅ Audio feature engineering
- ✅ Emotion-to-music mapping
- ✅ API rate limiting and error handling
- ✅ CORS and web security
- ✅ Asynchronous programming
- ✅ TypeScript type safety

---

## Common Questions

### Q: Why not use a neural network for recommendations?
**A:** Rule-based systems are:
- Interpretable and debuggable
- Don't require training data
- Leverage Spotify's existing recommendation engine
- Can be easily updated and modified

### Q: Why K-Means instead of other clustering algorithms?
**A:** K-Means is:
- Simple and fast
- Well-understood
- Good for spherical clusters
- Easy to interpret centroids

### Q: How accurate is emotion detection?
**A:** The Hugging Face model has ~80-85% accuracy for basic sentiment (POS/NEU/NEG). For more nuanced emotions, you'd need a specialized model.

### Q: Can I use this for commercial purposes?
**A:** Check the licenses:
- MIT License for this code 
- Spotify API Terms of Service 
- Hugging Face Model License 
- FMA Dataset License (CC BY 4.0) 

---

##  Next Steps After Understanding

1. **Clone and run** the project locally
2. **Experiment** with different emotion rules
3. **Read the notebook** to understand the ML research
4. **Contribute**: Add features, fix bugs, improve docs
5. **Build your own**: Use this as inspiration for other emotion-based apps

---

##  Need Help?

-  Read the [README.md](README.md) for setup
-  Check [SECURITY.md](SECURITY.md) for best practices
-  See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines
- Explore [notebooks/README.md](notebooks/README.md) for ML details

---

Happy Learning! 

*Last updated: November 16, 2025*

