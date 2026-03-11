// App.tsx
import React, { useEffect } from 'react';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { StatusBar, ActivityIndicator, View } from 'react-native';
import { initializeAudioPlayer } from './src/store/audioPlayer';
import { initializeLibrary } from './src/store/libraryStore';

// Auth
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import SplashScreen from './src/screens/Auth/SplashScreen';
import LoginScreen from './src/screens/Auth/LoginScreen';
import SignupScreen from './src/screens/Auth/SignupScreen';

// Main screens
import HomeScreen from './src/screens/Home/HomeScreen';
import SearchScreen from './src/screens/SearchScreen';
import LibraryScreen from './src/screens/LibraryScreen';
import AlbumScreen from './src/screens/AlbumScreen';
import NowPlayingScreen from './src/screens/Player/NowPlayingScreen';
import QueueScreen from './src/screens/Player/QueueScreen';
import PlaylistScreen from './src/screens/PlaylistScreen';

// Profile screens
import ProfileScreen from './src/screens/Profile/ProfileScreen';
import SettingsScreen from './src/screens/Profile/SettingsScreen';
import EditProfileScreen from './src/screens/Profile/EditProfileScreen';
import AboutScreen from './src/screens/Profile/AboutScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TabNavigator = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ color, size }) => {
        if (route.name === 'Home') {
          return <Ionicons name="home-outline" size={size} color={color} />;
        }
        if (route.name === 'Search') {
          return <Ionicons name="search-outline" size={size} color={color} />;
        }
        if (route.name === 'Library') {
          return <MaterialIcons name="library-music" size={size} color={color} />;
        }
        return <Ionicons name="person-outline" size={size} color={color} />;
      },
      tabBarActiveTintColor: '#1480d9',
      tabBarInactiveTintColor: '#9CA3AF',
      tabBarStyle: { 
        backgroundColor: '#000', 
        borderTopColor: '#282828',
        height: 60,
        paddingBottom: 8,
      },
      headerShown: false,
    })}
  >
    <Tab.Screen name="Home" component={HomeScreen} />
    <Tab.Screen name="Search" component={SearchScreen} />
    <Tab.Screen name="Library" component={LibraryScreen} />
    <Tab.Screen name="Profile" component={ProfileScreen} />
  </Tab.Navigator>
);

// Auth Stack Navigator
const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Splash" component={SplashScreen} />
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Signup" component={SignupScreen} />
  </Stack.Navigator>
);

// Main App Stack Navigator
const MainStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Tabs" component={TabNavigator} />
    <Stack.Screen name="Album" component={AlbumScreen} />
    <Stack.Screen name="NowPlaying" component={NowPlayingScreen} />
    <Stack.Screen name="Queue" component={QueueScreen} />
    <Stack.Screen name="PlaylistScreen" component={PlaylistScreen} />
    <Stack.Screen name="Settings" component={SettingsScreen} />
    <Stack.Screen name="EditProfile" component={EditProfileScreen} />
    <Stack.Screen name="About" component={AboutScreen} />
  </Stack.Navigator>
);

// Navigation Controller - decides between Auth and Main stacks
const Navigation = () => {
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      // Initialize audio player and library when authenticated
      initializeAudioPlayer();
      initializeLibrary();
    }
  }, [isAuthenticated]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#121212', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#1480d9" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={DarkTheme}>
      {isAuthenticated ? <MainStack /> : <AuthStack />}
    </NavigationContainer>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <StatusBar barStyle="light-content" backgroundColor="#121212" />
      <Navigation />
    </AuthProvider>
  );
};

export default App;
