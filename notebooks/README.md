# Machine Learning Model Development

## Overview

This directory contains Jupyter notebooks documenting the emotion detection and music recommendation model development process for RITHMA.

## Notebooks

### `Rithma_song_rec_sys_ml_train.ipynb`

Complete documentation of the ML development process:

- **Data Exploration**: Analysis of 14,306 tracks from the FMA (Free Music Archive) dataset
- **Feature Engineering**: Working with audio features (acousticness, danceability, energy, instrumentalness, liveness, speechiness, tempo, valence)
- **Clustering Analysis**: K-Means model training with k=7 clusters
- **Emotion Mapping**: Translation of clusters into emotion-based rules for Spotify API
- **Results**: Generation of `EMOTION_RULES` dictionary implemented in the backend

## Dataset

The project uses the **[FMA (Free Music Archive) dataset](https://github.com/mdeff/fma)**, specifically the `raw_echonest.csv` file which contains audio features for analysis.

- **Tracks analyzed**: 14,306
- **Audio features**: 8 (acousticness, danceability, energy, instrumentalness, liveness, speechiness, tempo, valence)
- **License**: [Creative Commons](https://creativecommons.org/licenses/by/4.0/)

## Requirements

Install dependencies:

```bash
pip install -r requirements.txt
```

## Usage

1. **Download the FMA dataset** (raw_echonest.csv) from the [official repository](https://github.com/mdeff/fma)
2. **Place the CSV file** in this `notebooks/` directory
3. **Run the notebook**:

```bash
jupyter notebook Rithma_song_rec_sys_ml_train.ipynb
```

## Key Findings

### 7 Identified Clusters:

- **Cluster 0**: The Positive Chill (happiness, chill)
- **Cluster 1**: The Energetic Negative (energetic, sadness, rage)
- **Cluster 2**: The Lo-fi Chill (chill, fear)
- **Cluster 3**: The Sad One (sadness)
- **Cluster 4**: The Crowded Chill (fallback)
- **Cluster 5**: The Danceable One (happiness)
- **Cluster 6**: The Vocal One (fallback)

### Emotion Rules

The analysis generated emotion-to-audio-feature mappings that power the recommendation system:

```python
EMOTION_RULES = {
    "happiness": "seed_genres=pop,dance,happy&target_valence=0.7&target_danceability=0.7",
    "sadness": "seed_genres=acoustic,sad,ambient&target_valence=0.3&target_energy=0.2",
    # ... and more
}
```

These rules are implemented in `backend/src/main.py`.

## Methodology

1. **Data Preprocessing**: StandardScaler normalization to handle different feature scales
2. **Model Selection**: Elbow Method to determine optimal k=7 clusters
3. **Training**: K-Means clustering on scaled audio features
4. **Analysis**: Heatmap visualization of cluster profiles
5. **Translation**: Mapping clusters to human emotions and Spotify API parameters

## Results Integration

The final output is **not a trained model file** (`.pkl`), but rather a **dynamic rules system** that:

- Maps emotions detected by Hugging Face API to Spotify audio parameters
- Enables recommendations from Spotify's entire 90M+ song catalog
- Ensures fresh and varied suggestions for users

## Validation

The hypothesis was successfully validated: **audio features are robust indicators of a song's emotional "vibe"**. The K-Means model identified distinct sonic clusters with measurable emotional profiles.

## Next Steps

- Experiment with different k values (k=5, k=9)
- Incorporate additional audio features (mode, key, time_signature)
- A/B testing of emotion rules in production
- User feedback loop to refine mappings

## References

- [FMA: A Dataset For Music Analysis](https://arxiv.org/abs/1612.01840)
- [FMA GitHub Repository](https://github.com/mdeff/fma)
- [Spotify Web API - Audio Features](https://developer.spotify.com/documentation/web-api/reference/get-audio-features)

---

**Note**: The dataset file (`raw_echonest.csv`) is not included in this repository due to size. Download it from the [FMA repository](https://github.com/mdeff/fma).

