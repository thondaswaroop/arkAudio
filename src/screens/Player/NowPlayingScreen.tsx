// src/screens/Player/NowPlayingScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useAudioPlayer } from '../../store/audioPlayer';
import { useLibraryStore } from '../../store/libraryStore';
import AddToPlaylistModal from '../../components/Modals/AddToPlaylistModal';
import CreatePlaylistModal from '../../components/Modals/CreatePlaylistModal';

const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const NowPlayingScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { 
    currentTrack, 
    isPlaying, 
    position, 
    duration, 
    play, 
    pause, 
    next, 
    previous, 
    seek,
    isShuffled,
    repeatMode,
    volume,
    toggleShuffle,
    toggleRepeat,
    setVolume,
  } = useAudioPlayer();

  // Use library store for favorites and playlists
  const {
    toggleFavorite,
    isFavorite,
    userPlaylists,
    addSongToPlaylist,
    createPlaylist,
    startDownload,
    isDownloaded,
    isDownloading,
    getDownloadProgress,
  } = useLibraryStore();

  const [isSeeking, setIsSeeking] = useState(false);
  const [seekPosition, setSeekPosition] = useState(0);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [showCreatePlaylistModal, setShowCreatePlaylistModal] = useState(false);

  useEffect(() => {
    if (!isSeeking) {
      setSeekPosition(position);
    }
  }, [position, isSeeking]);

  const handlePlayPause = () => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  };

  const handleSeekStart = () => {
    setIsSeeking(true);
  };

  const handleSeekChange = (value: number) => {
    setSeekPosition(value);
  };

  const handleSeekComplete = (value: number) => {
    setIsSeeking(false);
    seek(value);
  };
  
  const handleLikeToggle = async () => {
    if (currentTrack) {
      await toggleFavorite(currentTrack.id);
    }
  };

  const handleAddToPlaylist = async (playlistId: string, songId: string) => {
    await addSongToPlaylist(playlistId, songId);
  };

  const handleCreatePlaylist = async (name: string, description: string) => {
    await createPlaylist(name, description);
    setShowCreatePlaylistModal(false);
    setShowPlaylistModal(true);
  };

  const handleDownload = async () => {
    if (!currentTrack) return;

    if (isDownloaded(currentTrack.id)) {
      Alert.alert('Already Downloaded', `"${currentTrack.title}" is available offline.`);
      return;
    }

    if (isDownloading(currentTrack.id)) {
      Alert.alert('Download In Progress', `"${currentTrack.title}" is being downloaded.`);
      return;
    }

    try {
      await startDownload({
        ...currentTrack,
        album: currentTrack.album || '',
      });
      Alert.alert('Download Complete', `"${currentTrack.title}" is now available offline.`);
    } catch (error: any) {
      const msg = error?.message || 'Download failed. Please check your connection and try again.';
      Alert.alert('Download Failed', msg);
    }
  };
  
  const getRepeatIcon = () => {
    if (repeatMode === 'one') return 'repeat-one';
    return 'repeat';
  };
  
  const getRepeatColor = () => {
    return repeatMode !== 'off' ? '#1480d9' : '#b3b3b3';
  };

  if (!currentTrack) {
    return (
      <View style={styles.container}>
        <Text style={styles.noTrack}>No track playing</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="keyboard-arrow-down" size={32} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerSubtitle}>PLAYING FROM PLAYLIST</Text>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {currentTrack.album || 'Library'}
          </Text>
        </View>
        <TouchableOpacity>
          <MaterialIcons name="more-vert" size={28} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Artwork */}
      <View style={styles.artworkContainer}>
        <Image source={{ uri: currentTrack.artwork }} style={styles.artwork} />
      </View>

      {/* Track Info */}
      <View style={styles.trackInfo}>
        <View style={styles.trackTextContainer}>
          <Text style={styles.trackTitle} numberOfLines={1}>
            {currentTrack.title}
          </Text>
          <Text style={styles.trackArtist} numberOfLines={1}>
            {currentTrack.artist}
          </Text>
        </View>
        <TouchableOpacity style={styles.likeButton} onPress={handleLikeToggle}>
          <MaterialIcons 
            name={isFavorite(currentTrack.id) ? 'favorite' : 'favorite-border'} 
            size={28} 
            color="#1480d9" 
          />
        </TouchableOpacity>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <Slider
          style={styles.slider}
          value={isSeeking ? seekPosition : position}
          minimumValue={0}
          maximumValue={duration || 1}
          onValueChange={handleSeekChange}
          onSlidingStart={handleSeekStart}
          onSlidingComplete={handleSeekComplete}
          minimumTrackTintColor="#1480d9"
          maximumTrackTintColor="#4d4d4d"
          thumbTintColor="#1480d9"
        />
        <View style={styles.timeContainer}>
          <Text style={styles.timeText}>
            {formatTime(isSeeking ? seekPosition : position)}
          </Text>
          <Text style={styles.timeText}>{formatTime(duration)}</Text>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity style={styles.controlButton} onPress={toggleShuffle}>
          <MaterialIcons 
            name="shuffle" 
            size={26} 
            color={isShuffled ? '#1480d9' : '#b3b3b3'} 
          />
        </TouchableOpacity>
        
        <TouchableOpacity onPress={previous} style={styles.controlButton}>
          <MaterialIcons name="skip-previous" size={38} color="#fff" />
        </TouchableOpacity>
        
        <TouchableOpacity onPress={handlePlayPause} style={styles.playButton}>
          <MaterialIcons
            name={isPlaying ? 'pause' : 'play-arrow'}
            size={46}
            color="#000"
          />
        </TouchableOpacity>
        
        <TouchableOpacity onPress={next} style={styles.controlButton}>
          <MaterialIcons name="skip-next" size={38} color="#fff" />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.controlButton} onPress={toggleRepeat}>
          <MaterialIcons 
            name={getRepeatIcon()} 
            size={26} 
            color={getRepeatColor()} 
          />
        </TouchableOpacity>
      </View>

      {/* Bottom Actions */}
      <View style={styles.bottomActions}>
        <TouchableOpacity 
          style={styles.bottomButton}
          onPress={() => setShowVolumeSlider(!showVolumeSlider)}
        >
          <MaterialIcons 
            name={volume === 0 ? 'volume-off' : volume < 0.5 ? 'volume-down' : 'volume-up'} 
            size={24} 
            color="#b3b3b3" 
          />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.bottomButton}
          onPress={() => navigation.navigate('Queue' as never)}
        >
          <MaterialIcons name="queue-music" size={24} color="#b3b3b3" />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.bottomButton}
          onPress={() => setShowPlaylistModal(true)}
        >
          <MaterialIcons name="playlist-add" size={24} color="#b3b3b3" />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.bottomButton}
          onPress={handleDownload}
        >
          {currentTrack && isDownloading(currentTrack.id) ? (
            <View style={{ alignItems: 'center' }}>
              <ActivityIndicator size="small" color="#1480d9" />
              <Text style={{ color: '#1480d9', fontSize: 9, marginTop: 2 }}>
                {getDownloadProgress(currentTrack.id)}%
              </Text>
            </View>
          ) : (
            <MaterialIcons 
              name={currentTrack && isDownloaded(currentTrack.id) ? 'download-done' : 'download'} 
              size={24} 
              color={currentTrack && isDownloaded(currentTrack.id) ? '#1480d9' : '#b3b3b3'} 
            />
          )}
        </TouchableOpacity>
      </View>
      
      {/* Volume Slider */}
      {showVolumeSlider && (
        <View style={styles.volumeContainer}>
          <MaterialIcons name="volume-down" size={20} color="#b3b3b3" />
          <Slider
            style={styles.volumeSlider}
            value={volume}
            minimumValue={0}
            maximumValue={1}
            onValueChange={setVolume}
            minimumTrackTintColor="#1480d9"
            maximumTrackTintColor="#4d4d4d"
            thumbTintColor="#1480d9"
          />
          <MaterialIcons name="volume-up" size={20} color="#b3b3b3" />
        </View>
      )}

      {/* Add to Playlist Modal */}
      {currentTrack && (
        <AddToPlaylistModal
          visible={showPlaylistModal}
          onClose={() => setShowPlaylistModal(false)}
          playlists={userPlaylists}
          songId={currentTrack.id}
          onAddToPlaylist={handleAddToPlaylist}
          onCreateNew={() => {
            setShowPlaylistModal(false);
            setShowCreatePlaylistModal(true);
          }}
        />
      )}

      {/* Create Playlist Modal */}
      <CreatePlaylistModal
        visible={showCreatePlaylistModal}
        onClose={() => setShowCreatePlaylistModal(false)}
        onCreatePlaylist={handleCreatePlaylist}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  headerSubtitle: {
    color: '#b3b3b3',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  artworkContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 20,
  },
  artwork: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 8,
  },
  trackInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  trackTextContainer: {
    flex: 1,
    marginRight: 15,
  },
  trackTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 6,
  },
  trackArtist: {
    color: '#b3b3b3',
    fontSize: 16,
  },
  likeButton: {
    padding: 5,
  },
  progressContainer: {
    marginBottom: 20,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -10,
  },
  timeText: {
    color: '#b3b3b3',
    fontSize: 12,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 25,
    paddingHorizontal: 10,
  },
  controlButton: {
    padding: 10,
  },
  playButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#1480d9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 10,
    paddingHorizontal: 10,
  },
  bottomButton: {
    padding: 10,
  },
  volumeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingBottom: 15,
    gap: 10,
  },
  volumeSlider: {
    flex: 1,
    height: 40,
  },
  noTrack: {
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
    marginTop: 100,
  },
});

export default NowPlayingScreen;
