import React from 'react';
import { motion } from 'framer-motion';

const EmotionDisplay = ({ emotion, confidence, facesDetected, isDetecting }) => {
  const getEmotionColor = (emotion) => {
    const colors = {
      happy: '#51cf66',
      sad: '#339af0',
      angry: '#ff6b6b',
      fear: '#9775fa',
      surprise: '#ffd43b',
      disgust: '#ff8cc8',
      neutral: '#868e96',
      no_face: '#adb5bd',
    };
    return colors[emotion] || '#868e96';
  };

  const getEmotionEmoji = (emotion) => {
    const emojis = {
      happy: '😊',
      sad: '😢',
      angry: '😠',
      fear: '😨',
      surprise: '😲',
      disgust: '🤢',
      neutral: '😐',
      no_face: '👤',
    };
    return emojis[emotion] || '😐';
  };

  const getConfidenceLevel = (confidence) => {
    if (confidence >= 0.8) return 'Very High';
    if (confidence >= 0.6) return 'High';
    if (confidence >= 0.4) return 'Medium';
    if (confidence >= 0.2) return 'Low';
    return 'Very Low';
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.8) return '#51cf66';
    if (confidence >= 0.6) return '#ffd43b';
    if (confidence >= 0.4) return '#ff922b';
    return '#ff6b6b';
  };

  if (isDetecting) {
    return (
      <motion.div
        className="emotion-display"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="loading">
          <div style={{ fontSize: '3rem', marginBottom: '20px' }}>🤔</div>
          <h3>Detecting Emotion...</h3>
          <p>Please wait while we analyze your expression</p>
        </div>
      </motion.div>
    );
  }

  if (!emotion) {
    return (
      <div className="emotion-display">
        <div style={{ 
          textAlign: 'center', 
          padding: '40px', 
          background: 'rgba(255,255,255,0.1)', 
          borderRadius: '15px',
          color: '#666'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '20px' }}>🎭</div>
          <h3>Ready for Emotion Detection</h3>
          <p>Use webcam or upload an image to detect emotions</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="emotion-display"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, type: "spring", stiffness: 100 }}
    >
      <motion.div
        style={{
          fontSize: '4rem',
          marginBottom: '20px',
        }}
        animate={{ 
          scale: [1, 1.2, 1],
          rotate: [0, 5, -5, 0]
        }}
        transition={{ 
          duration: 0.6,
          repeat: 1,
          repeatType: "reverse"
        }}
      >
        {getEmotionEmoji(emotion)}
      </motion.div>

      <motion.h2
        className="emotion-text"
        style={{ color: getEmotionColor(emotion) }}
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        {emotion.replace('_', ' ').toUpperCase()}
      </motion.h2>

      <motion.div
        className="confidence-text"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <div style={{ 
          display: 'inline-block',
          background: getConfidenceColor(confidence),
          color: 'white',
          padding: '8px 16px',
          borderRadius: '20px',
          fontSize: '0.9rem',
          fontWeight: 'bold',
          marginBottom: '10px'
        }}>
          {getConfidenceLevel(confidence)} Confidence
        </div>
        <div style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>
          {(confidence * 100).toFixed(1)}%
        </div>
      </motion.div>

      {facesDetected > 0 && (
        <motion.div
          style={{ 
            marginTop: '15px',
            color: '#51cf66',
            fontSize: '0.9rem'
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          ✓ {facesDetected} face{facesDetected > 1 ? 's' : ''} detected
        </motion.div>
      )}

      {emotion === 'no_face' && (
        <motion.div
          style={{ 
            marginTop: '15px',
            color: '#ff6b6b',
            fontSize: '0.9rem'
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          ⚠️ No face detected in the image
        </motion.div>
      )}
    </motion.div>
  );
};

export default EmotionDisplay;