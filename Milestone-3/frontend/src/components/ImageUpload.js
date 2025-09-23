import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';

const ImageUpload = ({ onEmotionDetected, isDetecting, onError }) => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        onError('Please select a valid image file');
        return;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        onError('Image file is too large. Please select an image smaller than 10MB');
        return;
      }

      setSelectedImage(file);
      
      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDetectEmotion = async () => {
    if (!selectedImage) {
      onError('Please select an image first');
      return;
    }

    try {
      await onEmotionDetected(selectedImage);
    } catch (error) {
      console.error('Error detecting emotion:', error);
      onError('Failed to detect emotion from image');
    }
  };

  const clearImage = () => {
    setSelectedImage(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="image-upload-container">
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          ref={fileInputRef}
          className="input-file"
          id="image-upload"
        />
        <label htmlFor="image-upload" className="file-label">
          Choose Image File
        </label>
        
        {selectedImage && (
          <button className="button" onClick={clearImage}>
            Clear Image
          </button>
        )}
      </div>

      {previewUrl && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{ textAlign: 'center', marginBottom: '20px' }}
        >
          <img
            src={previewUrl}
            alt="Selected"
            className="uploaded-image"
            style={{ maxWidth: '100%', maxHeight: '400px' }}
          />
          
          <div style={{ marginTop: '15px' }}>
            <button
              className="button"
              onClick={handleDetectEmotion}
              disabled={isDetecting}
              style={{
                background: isDetecting ? '#ccc' : 'linear-gradient(45deg, #667eea, #764ba2)',
              }}
            >
              {isDetecting ? 'Detecting Emotion...' : 'Detect Emotion'}
            </button>
          </div>
        </motion.div>
      )}

      {!selectedImage && (
        <div style={{ 
          textAlign: 'center', 
          padding: '40px', 
          background: 'rgba(255,255,255,0.1)', 
          borderRadius: '15px',
          color: '#666'
        }}>
          <h3>No Image Selected</h3>
          <p>Click "Choose Image File" to upload an image for emotion detection</p>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;