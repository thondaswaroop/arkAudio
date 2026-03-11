// src/config/environment.ts
// Environment configuration for development and production

export const ENV_CONFIG = {
  // Toggle between local and remote data
  USE_LOCAL_DATA: true, // Set to false to use API
  
  // API Configuration
  API_BASE_URL: 'https://api.yourmusic.com/v1',
  API_TIMEOUT: 30000, // 30 seconds
  
  // Mock API (for testing without backend)
  USE_MOCK_API: false,
  
  // Feature flags
  ENABLE_AUTH: true,
  ENABLE_ANALYTICS: false,
  
  // Storage keys
  STORAGE_KEYS: {
    AUTH_TOKEN: '@arkAudio:authToken',
    USER_DATA: '@arkAudio:userData',
    REFRESH_TOKEN: '@arkAudio:refreshToken',
    REMEMBER_ME: '@arkAudio:rememberMe',
  },
};

// API Endpoints
export const API_ENDPOINTS = {
  // Auth endpoints
  LOGIN: '/auth/login',
  SIGNUP: '/auth/signup',
  LOGOUT: '/auth/logout',
  REFRESH_TOKEN: '/auth/refresh',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',
  
  // User endpoints
  USER_PROFILE: '/user/profile',
  UPDATE_PROFILE: '/user/update',
  
  // Music endpoints
  SONGS: '/music/songs',
  ALBUMS: '/music/albums',
  PLAYLISTS: '/music/playlists',
  ARTISTS: '/music/artists',
  SEARCH: '/music/search',
  
  // User data endpoints
  FAVORITES: '/user/favorites',
  DOWNLOADS: '/user/downloads',
  RECENT_PLAYS: '/user/recent',
  USER_PLAYLISTS: '/user/playlists',
};

// Development mode helpers
export const isDevelopment = __DEV__;
export const isProduction = !__DEV__;
