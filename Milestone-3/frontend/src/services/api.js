import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log('API Response received:', response.status, response.data);
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    console.error('Error details:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message
    });
    return Promise.reject(error);
  }
);

export const emotionAPI = {
  // Detect emotion from uploaded file
  detectEmotionFromFile: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await api.post('/detect-emotion', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Detect emotion from base64 image (webcam)
  detectEmotionFromBase64: async (imageData) => {
    console.log('Sending base64 image to API...');
    const response = await api.post('/detect-emotion-base64', {
      image: imageData,
    });
    console.log('API response:', response.data);
    return response.data;
  },

  // Get music recommendations
  getRecommendations: async (emotion, limit = 10) => {
    const response = await api.get(`/recommendations/${emotion}?limit=${limit}`);
    return response.data;
  },

  // Health check
  healthCheck: async () => {
    const response = await api.get('/health');
    return response.data;
  },
};

export default api;