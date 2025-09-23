import React, { useRef, useCallback, useState, useEffect } from 'react';
import Webcam from 'react-webcam';
import { motion } from 'framer-motion';

const WebcamCapture = ({ onEmotionDetected, isDetecting, onError }) => {
  const webcamRef = useRef(null);
  const [isWebcamOn, setIsWebcamOn] = useState(false);
  const [facingMode, setFacingMode] = useState('user');
  const [lastCaptureTime, setLastCaptureTime] = useState(0);
  const CAPTURE_INTERVAL = 3000; // Capture every 3 seconds

  const videoConstraints = {
    width: 640,
    height: 480,
    facingMode: facingMode,
  };

  const capture = useCallback(async () => {
    if (!webcamRef.current || isDetecting) {
      console.log('Webcam not ready or already detecting');
      return null;
    }

    try {
      const imageSrc = webcamRef.current.getScreenshot();
      if (!imageSrc) {
        console.log('No image captured from webcam');
        return null;
      }

      console.log('Captured image, detecting emotion...');
      const result = await onEmotionDetected(imageSrc);
      console.log('Emotion detection result:', result);
      return result;
    } catch (error) {
      console.error('Error detecting emotion:', error);
      onError('Failed to detect emotion from webcam: ' + error.message);
      return null;
    }
  }, [onEmotionDetected, isDetecting, onError]);

  // Auto-capture at intervals
  useEffect(() => {
    if (!isWebcamOn || isDetecting) return;

    const interval = setInterval(() => {
      const now = Date.now();
      if (now - lastCaptureTime >= CAPTURE_INTERVAL) {
        console.log('Auto-capturing image...');
        capture();
        setLastCaptureTime(now);
      }
    }, 1000); // Check every second

    return () => clearInterval(interval);
  }, [isWebcamOn, isDetecting, capture, lastCaptureTime]);

  const toggleWebcam = () => {
    setIsWebcamOn(!isWebcamOn);
  };

  const switchCamera = () => {
    setFacingMode(facingMode === 'user' ? 'environment' : 'user');
  };

  const manualCapture = () => {
    console.log('Manual capture triggered');
    capture();
    setLastCaptureTime(Date.now());
  };

  return (
    <div className="webcam-container">
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <button
          className="button"
          onClick={toggleWebcam}
          style={{
            background: isWebcamOn ? '#ff6b6b' : '#51cf66',
          }}
        >
          {isWebcamOn ? 'Stop Webcam' : 'Start Webcam'}
        </button>
        
        {isWebcamOn && (
          <>
            <button className="button" onClick={switchCamera}>
              Switch Camera
            </button>
            <button className="button" onClick={manualCapture} disabled={isDetecting}>
              {isDetecting ? 'Detecting...' : 'Capture Now'}
            </button>
            <button 
              className="button" 
              onClick={() => {
                console.log('Webcam ref:', webcamRef.current);
                console.log('Can capture:', webcamRef.current?.getScreenshot);
                if (webcamRef.current) {
                  const screenshot = webcamRef.current.getScreenshot();
                  console.log('Screenshot length:', screenshot ? screenshot.length : 'null');
                }
              }}
              style={{ background: '#ff6b6b' }}
            >
              Debug Webcam
            </button>
          </>
        )}
      </div>

      {isWebcamOn && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Webcam
            audio={false}
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            videoConstraints={videoConstraints}
            className="webcam-video"
            onUserMedia={() => {
              console.log('Webcam started successfully');
              console.log('Webcam ref:', webcamRef.current);
            }}
            onUserMediaError={(error) => {
              console.error('Webcam error:', error);
              onError('Failed to access webcam. Please check permissions and try again.');
            }}
          />
          
          <div style={{ textAlign: 'center', marginTop: '10px', color: '#666' }}>
            {isDetecting ? 'Detecting emotion...' : 'Webcam is active - auto-detecting every 3 seconds'}
          </div>
        </motion.div>
      )}

      {!isWebcamOn && (
        <div style={{ 
          textAlign: 'center', 
          padding: '40px', 
          background: 'rgba(255,255,255,0.1)', 
          borderRadius: '15px',
          color: '#666'
        }}>
          <h3>Webcam Not Active</h3>
          <p>Click "Start Webcam" to begin real-time emotion detection</p>
        </div>
      )}
    </div>
  );
};

export default WebcamCapture;