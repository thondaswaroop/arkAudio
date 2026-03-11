// src/screens/Auth/SplashScreen.tsx
import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../contexts/AuthContext';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

const SplashScreen = () => {
  const navigation = useNavigation<any>();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      // Navigate based on auth status
      setTimeout(() => {
        if (isAuthenticated) {
          navigation.replace('Main');
        } else {
          navigation.replace('Login');
        }
      }, 1500); // Show splash for at least 1.5 seconds
    }
  }, [isAuthenticated, isLoading, navigation]);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <MaterialIcons name="music-note" size={80} color="#1480d9" />
        <Text style={styles.appName}>Ark Audio</Text>
        <Text style={styles.tagline}>Your Music, Your Way</Text>
      </View>
      
      <View style={styles.footer}>
        <ActivityIndicator size="large" color="#1480d9" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    justifyContent: 'space-between',
    paddingVertical: 60,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  appName: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 20,
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 16,
    color: '#b3b3b3',
    marginTop: 10,
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  loadingText: {
    color: '#b3b3b3',
    fontSize: 14,
    marginTop: 10,
  },
});

export default SplashScreen;
