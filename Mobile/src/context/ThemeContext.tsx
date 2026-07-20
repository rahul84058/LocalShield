import React, { createContext, useContext, useState, useEffect } from 'react';

type ThemeColors = {
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  primary: string;
  primaryLight: string;
  danger: string;
  dangerLight: string;
  tabBar: string;
  cardShadow: string;
};

const lightTheme: ThemeColors = {
  background: '#F5F1E7', // Warm Paper
  surface: '#ffffff',
  text: '#16233A', // Ink Navy
  textSecondary: '#6b7280',
  border: '#e5e7eb',
  primary: '#2F7A63', // Community Teal
  primaryLight: 'rgba(47, 122, 99, 0.1)',
  danger: '#C7402F', // Signal Red
  dangerLight: 'rgba(199, 64, 47, 0.1)',
  tabBar: '#ffffff',
  cardShadow: '#000000',
};

const darkTheme: ThemeColors = {
  background: '#000000', // OLED Black
  surface: '#1C1C1E', // Apple System Gray 6
  text: '#F5F5F7', // Apple Off-White
  textSecondary: '#8E8E93', // Apple System Gray
  border: '#2C2C2E', // Subtle dark border
  primary: '#32D74B', // Vibrant Mint Green
  primaryLight: 'rgba(50, 215, 75, 0.15)',
  danger: '#FF453A', // Vibrant Red
  dangerLight: 'rgba(255, 69, 58, 0.15)',
  tabBar: '#121212', // Very dark gray for tab bar
  cardShadow: '#000000',
};

interface ThemeContextType {
  isDarkMode: boolean;
  toggleTheme: () => void;
  theme: ThemeColors;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const theme = isDarkMode ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme, theme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
