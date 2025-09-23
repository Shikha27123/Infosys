from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import cv2
import numpy as np
from PIL import Image
import io
import base64
import random
import time
from typing import List, Dict, Optional
import os
from dotenv import load_dotenv
import spotipy
from spotipy.oauth2 import SpotifyClientCredentials

# Load environment variables
load_dotenv()

app = FastAPI(title="Emotion Detection Music API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=False,  # Set to False when allowing all origins
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Spotify
spotify_client_id = os.getenv('SPOTIFY_CLIENT_ID')
spotify_client_secret = os.getenv('SPOTIFY_CLIENT_SECRET')

if spotify_client_id and spotify_client_secret:
    sp = spotipy.Spotify(
        client_credentials_manager=SpotifyClientCredentials(
            client_id=spotify_client_id,
            client_secret=spotify_client_secret
        )
    )
else:
    sp = None
    print("Spotify credentials not found. Using fallback music data.")

# Emotion detection setup
emotion_labels = ['angry', 'disgust', 'fear', 'happy', 'sad', 'surprise', 'neutral']
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

# Prediction smoothing
prediction_history = []
HISTORY_SIZE = 5

def smooth_prediction(emotion: str, confidence: float) -> tuple:
    """Apply smoothing to reduce flickering in emotion detection"""
    global prediction_history
    
    prediction_history.append((emotion, confidence))
    if len(prediction_history) > HISTORY_SIZE:
        prediction_history.pop(0)
    
    # Get most common emotion from recent predictions
    emotions = [pred[0] for pred in prediction_history]
    emotion_counts = {}
    for emo in emotions:
        emotion_counts[emo] = emotion_counts.get(emo, 0) + 1
    
    most_common_emotion = max(emotion_counts, key=emotion_counts.get)
    avg_confidence = sum([pred[1] for pred in prediction_history if pred[0] == most_common_emotion]) / emotion_counts[most_common_emotion]
    
    return most_common_emotion, avg_confidence

def detect_faces(image: np.ndarray) -> List[tuple]:
    """Detect faces in the image"""
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    faces = face_cascade.detectMultiScale(gray, 1.1, 4)
    return faces

def mock_emotion_detection(image: np.ndarray) -> tuple:
    """Mock emotion detection for demo purposes"""
    print("Running mock emotion detection...")
    faces = detect_faces(image)
    print(f"Detected {len(faces)} faces")
    
    if len(faces) == 0:
        print("No faces detected, returning no_face")
        return "no_face", 0.3, faces
    
    # Mock emotion prediction with some randomness
    emotion = random.choice(emotion_labels)
    confidence = random.uniform(0.6, 0.95)
    print(f"Mock prediction: {emotion} with confidence {confidence}")
    
    return emotion, confidence, faces

def get_spotify_recommendations(emotion: str, limit: int = 10) -> List[Dict]:
    """Get Spotify track recommendations based on emotion"""
    if not sp:
        return get_fallback_tracks(emotion, limit)
    
    try:
        # Emotion-based search queries
        search_queries = {
            'happy': 'upbeat happy energetic',
            'sad': 'sad melancholy emotional',
            'angry': 'aggressive rock metal',
            'fear': 'dark atmospheric scary',
            'surprise': 'surprising unexpected',
            'disgust': 'chill calm peaceful',
            'neutral': 'popular trending',
            'no_face': 'popular trending'
        }
        
        query = search_queries.get(emotion, 'popular music')
        results = sp.search(q=query, type='track', limit=limit)
        
        tracks = []
        for track in results['tracks']['items']:
            if track['preview_url']:
                tracks.append({
                    'id': track['id'],
                    'name': track['name'],
                    'artist': ', '.join([artist['name'] for artist in track['artists']]),
                    'album': track['album']['name'],
                    'preview_url': track['preview_url'],
                    'external_urls': track['external_urls'],
                    'album_art': track['album']['images'][0]['url'] if track['album']['images'] else None,
                    'duration_ms': track['duration_ms']
                })
        
        return tracks[:limit]
        
    except Exception as e:
        print(f"Error fetching Spotify recommendations: {e}")
        return get_fallback_tracks(emotion, limit)

def get_fallback_tracks(emotion: str, limit: int) -> List[Dict]:
    """Fallback tracks when Spotify API is not available"""
    fallback_tracks = {
        'happy': [
            {'id': '1', 'name': 'Happy', 'artist': 'Pharrell Williams', 'album': 'G I R L', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/51cf66/white?text=Happy', 'duration_ms': 233000},
            {'id': '2', 'name': 'Good as Hell', 'artist': 'Lizzo', 'album': 'Cuz I Love You', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/51cf66/white?text=Good+as+Hell', 'duration_ms': 202000},
            {'id': '3', 'name': "Can't Stop the Feeling!", 'artist': 'Justin Timberlake', 'album': 'Trolls (Original Motion Picture Soundtrack)', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/51cf66/white?text=Can%27t+Stop', 'duration_ms': 236000}
        ],
        'sad': [
            {'id': '4', 'name': 'Someone You Loved', 'artist': 'Lewis Capaldi', 'album': 'Divinely Uninspired To A Hellish Extent', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/339af0/white?text=Someone+You+Loved', 'duration_ms': 182000},
            {'id': '5', 'name': 'All of Me', 'artist': 'John Legend', 'album': 'Love In The Future', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/339af0/white?text=All+of+Me', 'duration_ms': 269000},
            {'id': '6', 'name': 'Stay', 'artist': 'Rihanna ft. Mikky Ekko', 'album': 'Unapologetic', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/339af0/white?text=Stay', 'duration_ms': 242000}
        ],
        'angry': [
            {'id': '7', 'name': 'Break Stuff', 'artist': 'Limp Bizkit', 'album': 'Chocolate Starfish And The Hot Dog Flavored Water', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/ff6b6b/white?text=Break+Stuff', 'duration_ms': 167000},
            {'id': '8', 'name': 'Killing in the Name', 'artist': 'Rage Against the Machine', 'album': 'Rage Against the Machine', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/ff6b6b/white?text=Killing+in+the+Name', 'duration_ms': 312000},
            {'id': '9', 'name': 'Bodies', 'artist': 'Drowning Pool', 'album': 'Sinner', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/ff6b6b/white?text=Bodies', 'duration_ms': 220000}
        ],
        'fear': [
            {'id': '10', 'name': 'Thriller', 'artist': 'Michael Jackson', 'album': 'Thriller', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/9775fa/white?text=Thriller', 'duration_ms': 357000},
            {'id': '11', 'name': "Somebody's Watching Me", 'artist': 'Rockwell', 'album': 'Somebody\'s Watching Me', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/9775fa/white?text=Somebody%27s+Watching', 'duration_ms': 240000},
            {'id': '12', 'name': 'Disturbia', 'artist': 'Rihanna', 'album': 'Good Girl Gone Bad', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/9775fa/white?text=Disturbia', 'duration_ms': 226000}
        ],
        'surprise': [
            {'id': '13', 'name': 'Uptown Funk', 'artist': 'Mark Ronson ft. Bruno Mars', 'album': 'Uptown Special', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/ffd43b/white?text=Uptown+Funk', 'duration_ms': 270000},
            {'id': '14', 'name': 'Shake It Off', 'artist': 'Taylor Swift', 'album': '1989', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/ffd43b/white?text=Shake+It+Off', 'duration_ms': 219000},
            {'id': '15', 'name': 'Happy', 'artist': 'Pharrell Williams', 'album': 'G I R L', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/ffd43b/white?text=Happy', 'duration_ms': 233000}
        ],
        'disgust': [
            {'id': '16', 'name': 'Breathe Me', 'artist': 'Sia', 'album': '1000 Forms of Fear', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/ff8cc8/white?text=Breathe+Me', 'duration_ms': 276000},
            {'id': '17', 'name': 'Mad World', 'artist': 'Gary Jules', 'album': 'Trading Snakeoil for Wolftickets', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/ff8cc8/white?text=Mad+World', 'duration_ms': 202000},
            {'id': '18', 'name': 'Creep', 'artist': 'Radiohead', 'album': 'Pablo Honey', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/ff8cc8/white?text=Creep', 'duration_ms': 238000}
        ],
        'neutral': [
            {'id': '19', 'name': 'Blinding Lights', 'artist': 'The Weeknd', 'album': 'After Hours', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/868e96/white?text=Blinding+Lights', 'duration_ms': 200000},
            {'id': '20', 'name': 'Watermelon Sugar', 'artist': 'Harry Styles', 'album': 'Fine Line', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/868e96/white?text=Watermelon+Sugar', 'duration_ms': 174000},
            {'id': '21', 'name': 'Levitating', 'artist': 'Dua Lipa', 'album': 'Future Nostalgia', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/868e96/white?text=Levitating', 'duration_ms': 203000}
        ],
        'no_face': [
            {'id': '22', 'name': 'Blinding Lights', 'artist': 'The Weeknd', 'album': 'After Hours', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/adb5bd/white?text=Blinding+Lights', 'duration_ms': 200000},
            {'id': '23', 'name': 'Watermelon Sugar', 'artist': 'Harry Styles', 'album': 'Fine Line', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/adb5bd/white?text=Watermelon+Sugar', 'duration_ms': 174000},
            {'id': '24', 'name': 'Levitating', 'artist': 'Dua Lipa', 'album': 'Future Nostalgia', 'preview_url': None, 'external_urls': {'spotify': '#'}, 'album_art': 'https://via.placeholder.com/300x300/adb5bd/white?text=Levitating', 'duration_ms': 203000}
        ]
    }
    
    tracks = fallback_tracks.get(emotion, fallback_tracks['neutral'])
    return tracks[:limit]

@app.options("/{path:path}")
async def options_handler(path: str):
    return {"message": "OK"}

@app.get("/")
async def root():
    return {"message": "Emotion Detection Music API is running", "status": "healthy"}

@app.post("/detect-emotion")
async def detect_emotion(file: UploadFile = File(...)):
    """Detect emotion from uploaded image"""
    try:
        # Read and process the uploaded file
        contents = await file.read()
        
        # Convert bytes to numpy array
        nparr = np.frombuffer(contents, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            raise HTTPException(status_code=400, detail="Invalid image format")
        
        # Detect emotion
        emotion, confidence, faces = mock_emotion_detection(image)
        
        # Apply smoothing for real-time detection
        smoothed_emotion, smoothed_confidence = smooth_prediction(emotion, confidence)
        
        # Draw face rectangles on image
        result_image = image.copy()
        for (x, y, w, h) in faces:
            cv2.rectangle(result_image, (x, y), (x+w, y+h), (0, 255, 0), 2)
            cv2.putText(result_image, f"{smoothed_emotion}: {smoothed_confidence:.2f}", 
                       (x, y-10), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
        
        # Convert result image to base64
        _, buffer = cv2.imencode('.jpg', result_image)
        img_base64 = base64.b64encode(buffer).decode('utf-8')
        
        return {
            "emotion": smoothed_emotion,
            "confidence": float(smoothed_confidence),
            "faces_detected": len(faces),
            "face_coordinates": faces.tolist() if len(faces) > 0 else [],
            "processed_image": f"data:image/jpeg;base64,{img_base64}"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing image: {str(e)}")

@app.post("/detect-emotion-base64")
async def detect_emotion_base64(data: dict):
    """Detect emotion from base64 encoded image (for webcam)"""
    try:
        print(f"Received base64 data: {data.get('image', '')[:100]}...")
        
        # Extract base64 data
        image_data = data.get("image", "")
        if "," in image_data:
            base64_data = image_data.split(",")[1]  # Remove data:image/jpeg;base64, prefix
        else:
            base64_data = image_data
            
        image_bytes = base64.b64decode(base64_data)
        
        # Convert to numpy array
        nparr = np.frombuffer(image_bytes, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if image is None:
            print("Failed to decode image")
            raise HTTPException(status_code=400, detail="Invalid image format")
        
        print(f"Image decoded successfully, shape: {image.shape}")
        
        # Detect emotion
        emotion, confidence, faces = mock_emotion_detection(image)
        print(f"Detected emotion: {emotion}, confidence: {confidence}, faces: {len(faces)}")
        
        # Apply smoothing for real-time detection
        smoothed_emotion, smoothed_confidence = smooth_prediction(emotion, confidence)
        
        result = {
            "emotion": smoothed_emotion,
            "confidence": float(smoothed_confidence),
            "faces_detected": len(faces),
            "face_coordinates": faces.tolist() if len(faces) > 0 else []
        }
        
        print(f"Returning result: {result}")
        return result
        
    except Exception as e:
        print(f"Error in detect_emotion_base64: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing image: {str(e)}")

@app.get("/recommendations/{emotion}")
async def get_recommendations(emotion: str, limit: int = 10):
    """Get Spotify track recommendations based on emotion"""
    try:
        tracks = get_spotify_recommendations(emotion, limit)
        return {
            "emotion": emotion,
            "tracks": tracks,
            "count": len(tracks)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching recommendations: {str(e)}")

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "spotify_connected": sp is not None,
        "timestamp": time.time()
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)