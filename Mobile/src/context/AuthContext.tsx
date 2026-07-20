import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';
import { initSocket, disconnectSocket } from '../services/socket';

type Role = 'Resident' | 'Authority';

interface UserData {
  _id: string;
  name: string;
  email: string;
  role: string;
  token?: string;
  neighborhood?: any;
}

interface AuthContextType {
  isLoggedIn: boolean;
  role: string;
  user: UserData | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role: string) => Promise<void>;
  googleLogin: (role?: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState<string>('Resident');
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore auth state from AsyncStorage on mount
  useEffect(() => {
    const restoreAuthState = async () => {
      try {
        const token = await AsyncStorage.getItem('jwt_token');
        if (token) {
          // Fetch user profile to verify token
          const { data } = await api.get('/auth/profile');
          setUser(data);
          setRole(data.role);
          setIsLoggedIn(true);
          await initSocket();
        }
      } catch (error) {
        console.warn('Failed to restore auth state (token might be invalid or missing):', error);
        await AsyncStorage.removeItem('jwt_token');
      } finally {
        setIsLoading(false);
      }
    };

    restoreAuthState();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      setUser(data);
      setRole(data.role);
      setIsLoggedIn(true);
      
      if (data.token) {
        await AsyncStorage.setItem('jwt_token', data.token);
        await initSocket();
      }
    } catch (error: any) {
      console.error('Failed to log in:', error.response?.data || error.message);
      throw error;
    }
  };

  const register = async (name: string, email: string, password: string, role: string) => {
    try {
      const { data } = await api.post('/auth/register', { name, email, password, role, coordinates: [0, 0] });
      setUser(data);
      setRole(data.role);
      setIsLoggedIn(true);
      
      if (data.token) {
        await AsyncStorage.setItem('jwt_token', data.token);
        await initSocket();
      }
    } catch (error: any) {
      console.error('Failed to register:', error.response?.data || error.message);
      throw error;
    }
  };

  const googleLogin = async (requestedRole?: string) => {
    try {
      // Simulate Google OAuth popup success response
      const mockGoogleProfile = {
        name: 'Google User',
        email: 'google_user@gmail.com',
        coordinates: [0,0], // Default fallback coordinates
        role: requestedRole // Pass the requested role to the backend
      };
      
      const { data } = await api.post('/auth/google', mockGoogleProfile);
      setUser(data);
      setRole(data.role);
      setIsLoggedIn(true);
      
      if (data.token) {
        await AsyncStorage.setItem('jwt_token', data.token);
        await initSocket();
      }
    } catch (error: any) {
      console.error('Failed to authenticate with Google:', error.response?.data || error.message);
      throw error;
    }
  };

  const logout = async () => {
    try {
      setIsLoggedIn(false);
      setRole('Resident');
      setUser(null);
      disconnectSocket();
      
      // Clear from AsyncStorage
      await AsyncStorage.removeItem('jwt_token');
    } catch (error) {
      console.warn('Failed to clear auth state (ignoring if native module missing):', error);
      // Still update state even if storage fails
    }
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, role, user, login, register, googleLogin, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
