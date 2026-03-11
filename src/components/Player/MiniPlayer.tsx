// src/components/Player/MiniPlayer.tsx
import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useAudioPlayer } from '../../store/audioPlayer';

const MiniPlayer = () => {
  const navigation = useNavigation<any>();
  const { 
    currentTrack, 
    isPlaying, 
    play, 
    pause, 
    next,
    getDownloadingTracks,
    getDownloadProgress,
  } = useAudioPlayer();
  
  const downloadingTracks = getDownloadingTracks();

  if (!currentTrack) return null;

  const handlePlayPause = () => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  };

  return (
    <View style={styles.wrapper}>
      {/* Active Downloads Indicator */}
      {downloadingTracks.length > 0 && (
        <View style={styles.downloadsContainer}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.downloadsScroll}
          >
            {downloadingTracks.map((track) => {
              const progress = getDownloadProgress(track.id);
              return (
                <View key={track.id} style={styles.downloadItem}>
                  <MaterialIcons name="download" size={14} color="#1480d9" />
                  <Text style={styles.downloadText} numberOfLines={1}>
                    {track.title}
                  </Text>
                  <View style={styles.downloadProgressBar}>
                    <View style={[styles.downloadProgressFill, { width: `${progress}%` }]} />
                  </View>
                  <Text style={styles.downloadPercent}>{Math.round(progress)}%</Text>
                </View>
              );
            })}
          </ScrollView>
        </View>
      )}
      
      {/* Mini Player */}
      <TouchableOpacity
        style={styles.container}
        activeOpacity={0.95}
        onPress={() => navigation.navigate('NowPlaying')}
      >
        <Image
          source={{ uri: currentTrack.artwork }}
          style={styles.artwork}
        />
        
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>
            {currentTrack.title}
          </Text>
          <Text style={styles.artist} numberOfLines={1}>
            {currentTrack.artist}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={(e) => {
            e.stopPropagation();
            handlePlayPause();
          }}
        >
          <MaterialIcons
            name={isPlaying ? 'pause' : 'play-arrow'}
            size={32}
            color="#fff"
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={(e) => {
            e.stopPropagation();
            next();
          }}
        >
          <MaterialIcons name="skip-next" size={28} color="#fff" />
        </TouchableOpacity>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 60, // Space for tab bar
    backgroundColor: 'transparent',
  },
  downloadsContainer: {
    backgroundColor: '#1a1a1a',
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginHorizontal: 10,
    marginBottom: 4,
    borderRadius: 8,
  },
  downloadsScroll: {
    flexDirection: 'row',
    gap: 12,
  },
  downloadItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#282828',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 6,
  },
  downloadText: {
    color: '#fff',
    fontSize: 11,
    maxWidth: 100,
  },
  downloadProgressBar: {
    width: 40,
    height: 4,
    backgroundColor: '#404040',
    borderRadius: 2,
    overflow: 'hidden',
  },
  downloadProgressFill: {
    height: '100%',
    backgroundColor: '#1480d9',
    borderRadius: 2,
  },
  downloadPercent: {
    color: '#1480d9',
    fontSize: 10,
    fontWeight: '600',
    minWidth: 30,
  },
  container: {
    marginHorizontal: 10,
    height: 60,
    backgroundColor: '#282828',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  artwork: {
    width: 45,
    height: 45,
    borderRadius: 4,
  },
  info: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  title: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  artist: {
    color: '#b3b3b3',
    fontSize: 12,
  },
  button: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
});

export default MiniPlayer;
