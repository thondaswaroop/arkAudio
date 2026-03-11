import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

export const globalConstants = {
  API_URL: 'https://api.example.com',
  DEFAULT_IMAGE: 'https://i.pravatar.cc/',
  APP_NAME: 'Ark Audio',
  SUPPORTED_FORMATS: ['mp3', 'wav', 'flac'],
  MAX_PLAYLIST_SIZE: 100,
  CACHE_DURATION: 3600,
  THEME_COLOR: '#1480d9',
  ERROR_MESSAGES: {
    NETWORK_ERROR: 'Network error, please try again later.',
    NOT_FOUND: 'The requested resource was not found.',
    UNAUTHORIZED: 'You are not authorized to perform this action.',
  },
};

// PREMIUM FEATURE FLAG
// Set to false to make all features free for users
// Set to true to enable premium tier restrictions
export const PREMIUM_ENABLED = false;

// Premium Feature Configuration
export const PremiumFeatures = {
  // When PREMIUM_ENABLED is true, these features require premium
  DOWNLOADS: true,           // Offline downloads
  AD_FREE: true,            // No advertisements
  HIGH_QUALITY: true,       // High quality audio
  UNLIMITED_SKIPS: true,    // Unlimited song skips
  OFFLINE_MODE: true,       // Offline playback
  PLAYLIST_LIMIT: false,    // Remove playlist creation limit
};

// User's current premium status (can be managed via auth/subscription)
export const userPremiumStatus = {
  isPremium: false,
  tier: 'free', // 'free', 'premium', 'family'
};

export const icons = {
  Icon: Ionicons,
  FIcon: FontAwesome,
  MIcon: MaterialIcons,
};
