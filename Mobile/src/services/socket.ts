import { io, Socket } from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const defaultApiUrl = Platform.OS === 'android' 
  ? 'http://10.0.2.2:5001' 
  : 'http://127.0.0.1:5001';

const SOCKET_URL = process.env.EXPO_PUBLIC_API_URL 
  ? process.env.EXPO_PUBLIC_API_URL.replace('/api', '') 
  : defaultApiUrl;

let socket: Socket | null = null;

export const initSocket = async () => {
  if (socket) return socket;

  const token = await AsyncStorage.getItem('jwt_token');
  if (!token) {
    console.warn('Cannot initialize socket without token');
    return null;
  }

  socket = io(SOCKET_URL, {
    auth: {
      token
    }
  });

  socket.on('connect', () => {
    console.log('Socket connected:', socket?.id);
  });

  socket.on('connect_error', (err) => {
    console.error('Socket connection error:', err.message);
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
