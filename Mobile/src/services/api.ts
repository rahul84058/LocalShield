import axios from 'axios';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Default API URL based on platform.
// For Android Emulator, localhost is 10.0.2.2.
// For iOS Simulator and Web, localhost is 127.0.0.1.
// Override this using EXPO_PUBLIC_API_URL in .env if testing on a physical device.
const defaultApiUrl = Platform.OS === 'android' 
  ? 'http://10.0.2.2:5001/api' 
  : 'http://127.0.0.1:5001/api';

const API_URL = process.env.EXPO_PUBLIC_API_URL || defaultApiUrl;

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach JWT token to every request
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('jwt_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      // Ignore async storage errors for token retrieval
      console.warn('Error reading token for request:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
