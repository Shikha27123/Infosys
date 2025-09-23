import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlay, FaPause, FaVolumeUp, FaVolumeMute, FaSpotify } from 'react-icons/fa';

const MusicPlayer = ({ tracks, emotion, isLoading }) => {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [moodLock, setMoodLock] = useState(false);
  
  const audioRef = useRef(null);

  const currentTrack = tracks[currentTrackIndex];

  // Handle audio events
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleDurationChange = () => setDuration(audio.duration);
    const handleEnded = () => {
      setIsPlaying(false);
      // Auto-play next track
      if (currentTrackIndex < tracks.length - 1) {
        setCurrentTrackIndex(currentTrackIndex + 1);
      }
    };
    const handleLoadStart = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('loadstart', handleLoadStart);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('durationchange', handleDurationChange);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('loadstart', handleLoadStart);
    };
  }, [currentTrackIndex, tracks.length]);

  // Update audio when track changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    audio.load();
    if (isPlaying) {
      audio.play().catch(console.error);
    }
  }, [currentTrackIndex, currentTrack]);

  // Auto-play when new tracks are loaded (unless mood is locked)
  useEffect(() => {
    if (tracks.length > 0 && !moodLock && currentTrackIndex === 0) {
      setCurrentTrackIndex(0);
    }
  }, [tracks, moodLock]);

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(console.error);
    }
    setIsPlaying(!isPlaying);
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : newVolume;
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? volume : 0;
    }
    setIsMuted(!isMuted);
  };

  const formatTime = (time) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleTrackSelect = (index) => {
    setCurrentTrackIndex(index);
    setIsPlaying(false);
  };

  const playNext = () => {
    if (currentTrackIndex < tracks.length - 1) {
      setCurrentTrackIndex(currentTrackIndex + 1);
    }
  };

  const playPrevious = () => {
    if (currentTrackIndex > 0) {
      setCurrentTrackIndex(currentTrackIndex - 1);
    }
  };

  if (isLoading) {
    return (
      <div className="music-player">
        <div className="loading">
          <div style={{ fontSize: '2rem', marginBottom: '20px' }}>🎵</div>
          <h3>Loading Music Recommendations...</h3>
          <p>Finding the perfect songs for your mood</p>
        </div>
      </div>
    );
  }

  if (!tracks || tracks.length === 0) {
    return (
      <div className="music-player">
        <div style={{ 
          textAlign: 'center', 
          padding: '40px', 
          background: 'rgba(255,255,255,0.1)', 
          borderRadius: '15px',
          color: '#666'
        }}>
          <div style={{ fontSize: '2rem', marginBottom: '20px' }}>🎵</div>
          <h3>No Music Recommendations</h3>
          <p>Detect an emotion to get personalized music recommendations</p>
        </div>
      </div>
    );
  }

  return (
    <div className="music-player">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ margin: 0, color: '#333' }}>
          Music for {emotion ? emotion.replace('_', ' ') : 'your mood'}
        </h3>
        <button
          className="button"
          onClick={() => setMoodLock(!moodLock)}
          style={{
            background: moodLock ? '#51cf66' : '#ff6b6b',
            fontSize: '0.9rem',
            padding: '8px 16px'
          }}
        >
          {moodLock ? '🔒 Mood Locked' : '🔓 Lock Mood'}
        </button>
      </div>

      {currentTrack && (
        <motion.div
          key={currentTrackIndex}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
          className="current-track"
          style={{
            background: 'rgba(255,255,255,0.9)',
            borderRadius: '15px',
            padding: '20px',
            marginBottom: '20px',
            textAlign: 'center'
          }}
        >
          {currentTrack.album_art && (
            <img
              src={currentTrack.album_art}
              alt={currentTrack.album}
              style={{
                width: '200px',
                height: '200px',
                objectFit: 'cover',
                borderRadius: '10px',
                marginBottom: '15px',
                boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
              }}
            />
          )}
          
          <h4 style={{ fontSize: '1.5rem', marginBottom: '10px', color: '#333' }}>
            {currentTrack.name}
          </h4>
          
          <p style={{ color: '#666', marginBottom: '20px' }}>
            {currentTrack.artist} • {currentTrack.album}
          </p>

          <audio
            ref={audioRef}
            src={currentTrack.preview_url}
            preload="metadata"
            volume={isMuted ? 0 : volume}
          />

          <div className="audio-controls" style={{ justifyContent: 'center', marginBottom: '15px' }}>
            <button className="play-button" onClick={playPrevious} disabled={currentTrackIndex === 0}>
              ⏮
            </button>
            <button className="play-button" onClick={togglePlayPause}>
              {isPlaying ? <FaPause /> : <FaPlay />}
            </button>
            <button className="play-button" onClick={playNext} disabled={currentTrackIndex === tracks.length - 1}>
              ⏭
            </button>
          </div>

          <div style={{ marginBottom: '15px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#666', marginBottom: '5px' }}>
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
            <input
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              onChange={(e) => {
                const newTime = parseFloat(e.target.value);
                setCurrentTime(newTime);
                if (audioRef.current) {
                  audioRef.current.currentTime = newTime;
                }
              }}
              className="audio-player"
              style={{ width: '100%' }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
            <button className="play-button" onClick={toggleMute}>
              {isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              style={{ width: '100px' }}
            />
          </div>

          {currentTrack.external_urls?.spotify && (
            <a
              href={currentTrack.external_urls.spotify}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                marginTop: '15px',
                padding: '10px 20px',
                background: '#1db954',
                color: 'white',
                textDecoration: 'none',
                borderRadius: '25px',
                fontSize: '0.9rem',
                fontWeight: 'bold'
              }}
            >
              <FaSpotify /> Open in Spotify
            </a>
          )}
        </motion.div>
      )}

      <div className="track-list">
        <AnimatePresence>
          {tracks.map((track, index) => (
            <motion.div
              key={track.id || index}
              className="track-item"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              onClick={() => handleTrackSelect(index)}
              style={{
                cursor: 'pointer',
                border: index === currentTrackIndex ? '3px solid #667eea' : '3px solid transparent',
                transform: index === currentTrackIndex ? 'scale(1.02)' : 'scale(1)',
              }}
            >
              {track.album_art && (
                <img
                  src={track.album_art}
                  alt={track.album}
                  className="track-art"
                />
              )}
              
              <h4 className="track-title">{track.name}</h4>
              <p className="track-artist">{track.artist}</p>
              <p style={{ fontSize: '0.9rem', color: '#999' }}>{track.album}</p>
              
              {index === currentTrackIndex && (
                <div style={{ 
                  textAlign: 'center', 
                  marginTop: '10px', 
                  color: '#667eea', 
                  fontWeight: 'bold' 
                }}>
                  Now Playing
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default MusicPlayer;