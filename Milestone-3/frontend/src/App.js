import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import WebcamCapture from './components/WebcamCapture';
import ImageUpload from './components/ImageUpload';
import EmotionDisplay from './components/EmotionDisplay';
import MusicPlayer from './components/MusicPlayer';
import { emotionAPI } from './services/api';
import './App.css';

function App() {
  const [emotion, setEmotion] = useState(null);
  const [confidence, setConfidence] = useState(0);
  const [facesDetected, setFacesDetected] = useState(0);
  const [tracks, setTracks] = useState([]);
  const [isDetecting, setIsDetecting] = useState(false);
  const [isLoadingMusic, setIsLoadingMusic] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [activeTab, setActiveTab] = useState('webcam');
  const [apiHealth, setApiHealth] = useState(null);

  // Check API health on component mount
  useEffect(() => {
    checkApiHealth();
  }, []);

  const checkApiHealth = async () => {
    try {
      console.log('Checking API health...');
      const health = await emotionAPI.healthCheck();
      console.log('API health response:', health);
      setApiHealth(health);
    } catch (error) {
      console.error('API health check failed:', error);
      setApiHealth({ status: 'unhealthy' });
    }
  };

  const testApiConnection = async () => {
    try {
      console.log('Testing API connection...');
      const health = await emotionAPI.healthCheck();
      console.log('API test successful:', health);
      showSuccess('API connection successful!');
    } catch (error) {
      console.error('API test failed:', error);
      showError('API connection failed: ' + error.message);
    }
  };

  const showError = (message) => {
    setError(message);
    setSuccess(null);
    setTimeout(() => setError(null), 5000);
  };

  const showSuccess = (message) => {
    setSuccess(message);
    setError(null);
    setTimeout(() => setSuccess(null), 3000);
  };

  const detectEmotion = useCallback(async (imageData) => {
    console.log('Starting emotion detection...');
    setIsDetecting(true);
    setError(null);
    
    try {
      let result;
      
      if (typeof imageData === 'string') {
        // Base64 image from webcam
        console.log('Detecting emotion from webcam image...');
        result = await emotionAPI.detectEmotionFromBase64(imageData);
      } else {
        // File from upload
        console.log('Detecting emotion from uploaded file...');
        result = await emotionAPI.detectEmotionFromFile(imageData);
      }

      console.log('Emotion detection result:', result);
      setEmotion(result.emotion);
      setConfidence(result.confidence);
      setFacesDetected(result.faces_detected);
      
      showSuccess(`Emotion detected: ${result.emotion}`);
      
      // Fetch music recommendations
      console.log('Fetching music recommendations...');
      await fetchMusicRecommendations(result.emotion);
      
      return result;
    } catch (error) {
      console.error('Error detecting emotion:', error);
      showError(error.response?.data?.detail || 'Failed to detect emotion');
      throw error;
    } finally {
      setIsDetecting(false);
    }
  }, []);

  const fetchMusicRecommendations = async (emotion) => {
    if (!emotion) return;
    
    console.log(`Fetching music recommendations for emotion: ${emotion}`);
    setIsLoadingMusic(true);
    setError(null);
    
    try {
      const result = await emotionAPI.getRecommendations(emotion, 10);
      console.log('Music recommendations result:', result);
      setTracks(result.tracks);
      showSuccess(`Found ${result.tracks.length} music recommendations`);
    } catch (error) {
      console.error('Error fetching music recommendations:', error);
      showError('Failed to fetch music recommendations');
      // Set fallback tracks
      setTracks([]);
    } finally {
      setIsLoadingMusic(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setError(null);
    setSuccess(null);
  };

  return (
    <div className="App">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <header style={{ textAlign: 'center', marginBottom: '40px' }}>
            <h1 style={{ 
              fontSize: '3rem', 
              fontWeight: 'bold', 
              color: 'white', 
              textShadow: '0 4px 8px rgba(0,0,0,0.3)',
              marginBottom: '10px'
            }}>
              🎭 Emotion Music App
            </h1>
            <p style={{ 
              fontSize: '1.2rem', 
              color: 'rgba(255,255,255,0.9)',
              marginBottom: '20px'
            }}>
              Detect emotions and get personalized music recommendations
            </p>
            
            {/* API Status */}
            <div style={{ 
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <div style={{ 
                display: 'inline-block',
                padding: '8px 16px',
                borderRadius: '20px',
                fontSize: '0.9rem',
                fontWeight: 'bold',
                background: apiHealth?.status === 'healthy' ? '#51cf66' : '#ff6b6b',
                color: 'white'
              }}>
                {apiHealth?.status === 'healthy' ? '🟢 API Connected' : '🔴 API Disconnected'}
              </div>
              <button
                className="button"
                onClick={testApiConnection}
                style={{
                  fontSize: '0.8rem',
                  padding: '6px 12px',
                  background: '#667eea'
                }}
              >
                Test API
              </button>
            </div>
          </header>
        </motion.div>

        {/* Error and Success Messages */}
        {error && (
          <motion.div
            className="error-message"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {error}
          </motion.div>
        )}

        {success && (
          <motion.div
            className="success-message"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {success}
          </motion.div>
        )}

        {/* Tab Navigation */}
        <div className="card">
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            marginBottom: '30px',
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '25px',
            padding: '5px'
          }}>
            <button
              className={`button ${activeTab === 'webcam' ? 'active' : ''}`}
              onClick={() => handleTabChange('webcam')}
              style={{
                background: activeTab === 'webcam' ? 'white' : 'transparent',
                color: activeTab === 'webcam' ? '#667eea' : 'white',
                margin: '0 5px'
              }}
            >
              📹 Webcam
            </button>
            <button
              className={`button ${activeTab === 'upload' ? 'active' : ''}`}
              onClick={() => handleTabChange('upload')}
              style={{
                background: activeTab === 'upload' ? 'white' : 'transparent',
                color: activeTab === 'upload' ? '#667eea' : 'white',
                margin: '0 5px'
              }}
            >
              📁 Upload Image
            </button>
          </div>

          {/* Tab Content */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: activeTab === 'webcam' ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'webcam' ? (
              <WebcamCapture
                onEmotionDetected={detectEmotion}
                isDetecting={isDetecting}
                onError={showError}
              />
            ) : (
              <ImageUpload
                onEmotionDetected={detectEmotion}
                isDetecting={isDetecting}
                onError={showError}
              />
            )}
          </motion.div>
        </div>

        {/* Emotion Display */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="card">
            <EmotionDisplay
              emotion={emotion}
              confidence={confidence}
              facesDetected={facesDetected}
              isDetecting={isDetecting}
            />
          </div>
        </motion.div>

        {/* Music Player */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <div className="card">
            <MusicPlayer
              tracks={tracks}
              emotion={emotion}
              isLoading={isLoadingMusic}
            />
          </div>
        </motion.div>

        {/* Footer */}
        <motion.footer
          style={{ 
            textAlign: 'center', 
            marginTop: '40px', 
            color: 'rgba(255,255,255,0.7)',
            fontSize: '0.9rem'
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <p>Built with React, FastAPI, and OpenCV</p>
          <p>Powered by Spotify Web API</p>
        </motion.footer>
      </div>
    </div>
  );
}

export default App;