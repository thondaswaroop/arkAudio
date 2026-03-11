import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  ScrollView,
  StyleSheet,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { globalStyles } from '../styles/globalStyles';
import { useAudioPlayer } from '../store/audioPlayer';
import { useLibraryStore } from '../store/libraryStore';
import { Track } from '../services/data/dataService';
import MiniPlayer from '../components/Player/MiniPlayer';

const PlaylistScreen = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { loadAndPlay } = useAudioPlayer();
  
  const playlistId = route.params?.playlistId;

  const {
    getPlaylistById,
    getPlaylistSongs,
    removeSongFromPlaylist,
    updatePlaylist,
    deletePlaylist,
    toggleFavorite,
    isFavorite,
  } = useLibraryStore();

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const playlist = getPlaylistById(playlistId);
  const playlistSongs = playlist ? getPlaylistSongs(playlistId) : [];

  useEffect(() => {
    if (playlist) {
      setEditName(playlist.name);
      setEditDescription(playlist.description);
    }
  }, [playlist]);

  if (!playlist) {
    return (
      <View style={[globalStyles.container, styles.centerContainer]}>
        <MaterialIcons name="library-music" size={64} color="#333" />
        <Text style={styles.notFoundText}>Playlist not found</Text>
        <TouchableOpacity
          style={styles.goBackButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.goBackButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handlePlay = async (index: number) => {
    if (playlistSongs.length > 0) {
      await loadAndPlay(playlistSongs as any, index);
      navigation.navigate('NowPlaying');
    }
  };

  const handlePlayAll = () => {
    if (playlistSongs.length > 0) {
      handlePlay(0);
    }
  };

  const handleShufflePlay = () => {
    if (playlistSongs.length > 0) {
      const randomIndex = Math.floor(Math.random() * playlistSongs.length);
      handlePlay(randomIndex);
    }
  };

  const handleRemoveSong = (songId: string, songTitle: string) => {
    Alert.alert(
      'Remove Song',
      `Remove "${songTitle}" from this playlist?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeSongFromPlaylist(playlistId, songId),
        },
      ]
    );
  };

  const handleDeletePlaylist = () => {
    Alert.alert(
      'Delete Playlist',
      `Are you sure you want to delete "${playlist.name}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deletePlaylist(playlistId);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const handleSaveEdit = async () => {
    if (!editName.trim()) {
      Alert.alert('Error', 'Playlist name cannot be empty');
      return;
    }
    await updatePlaylist(playlistId, {
      name: editName.trim(),
      description: editDescription.trim(),
    });
    setIsEditing(false);
  };

  const formatDuration = (seconds: number = 0) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const totalDuration = playlistSongs.reduce((acc, song) => acc + (song.duration || 0), 0);

  const renderSong = ({ item, index }: { item: Track; index: number }) => (
    <TouchableOpacity
      style={styles.songRow}
      onPress={() => handlePlay(index)}
    >
      <Text style={styles.songIndex}>{index + 1}</Text>
      <Image source={{ uri: item.artwork }} style={styles.songImage} />
      <View style={styles.songInfo}>
        <Text style={styles.songTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.songArtist} numberOfLines={1}>{item.artist}</Text>
      </View>
      <TouchableOpacity
        style={styles.favoriteButton}
        onPress={() => toggleFavorite(item.id)}
      >
        <MaterialIcons
          name={isFavorite(item.id) ? 'favorite' : 'favorite-border'}
          size={22}
          color={isFavorite(item.id) ? '#ff4444' : '#888'}
        />
      </TouchableOpacity>
      <Text style={styles.songDuration}>{formatDuration(item.duration)}</Text>
      <TouchableOpacity
        style={styles.moreButton}
        onPress={() => handleRemoveSong(item.id, item.title)}
      >
        <MaterialIcons name="more-vert" size={20} color="#888" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={globalStyles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setIsEditing(true)}
          >
            <MaterialIcons name="edit" size={22} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={handleDeletePlaylist}
          >
            <MaterialIcons name="delete" size={22} color="#ff4444" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Playlist Info */}
        <View style={styles.playlistInfo}>
          <Image
            source={{ uri: playlist.artwork }}
            style={styles.playlistImage}
          />
          <Text style={styles.playlistName}>{playlist.name}</Text>
          {playlist.description ? (
            <Text style={styles.playlistDescription}>{playlist.description}</Text>
          ) : null}
          <Text style={styles.playlistStats}>
            {playlistSongs.length} songs • {formatDuration(totalDuration)}
          </Text>
        </View>

        {/* Action Buttons */}
        {playlistSongs.length > 0 && (
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.shuffleButton} onPress={handleShufflePlay}>
              <MaterialIcons name="shuffle" size={20} color="#fff" />
              <Text style={styles.shuffleButtonText}>Shuffle</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.playButton} onPress={handlePlayAll}>
              <MaterialIcons name="play-arrow" size={28} color="#fff" />
            </TouchableOpacity>
          </View>
        )}

        {/* Songs List */}
        {playlistSongs.length > 0 ? (
          <FlatList
            data={playlistSongs}
            renderItem={renderSong}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            style={styles.songsList}
          />
        ) : (
          <View style={styles.emptyState}>
            <MaterialIcons name="music-note" size={64} color="#333" />
            <Text style={styles.emptyTitle}>No songs yet</Text>
            <Text style={styles.emptySubtitle}>
              Add songs to this playlist from the search or album screens
            </Text>
          </View>
        )}

        <View style={{ height: 150 }} />
      </ScrollView>

      <MiniPlayer />

      {/* Edit Modal */}
      <Modal
        visible={isEditing}
        transparent
        animationType="fade"
        onRequestClose={() => setIsEditing(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Playlist</Text>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Name</Text>
              <TextInput
                style={styles.textInput}
                value={editName}
                onChangeText={setEditName}
                placeholder="Playlist name"
                placeholderTextColor="#666"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Description</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={editDescription}
                onChangeText={setEditDescription}
                placeholder="Add a description..."
                placeholderTextColor="#666"
                multiline
              />
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setIsEditing(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveEdit}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  centerContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  notFoundText: {
    color: '#888',
    fontSize: 18,
    marginTop: 16,
  },
  goBackButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#1480d9',
    borderRadius: 24,
  },
  goBackButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1e1e1e',
    borderRadius: 20,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  playlistInfo: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  playlistImage: {
    width: 180,
    height: 180,
    borderRadius: 8,
    backgroundColor: '#333',
  },
  playlistName: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 16,
    textAlign: 'center',
  },
  playlistDescription: {
    color: '#888',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  playlistStats: {
    color: '#666',
    fontSize: 13,
    marginTop: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    gap: 16,
  },
  shuffleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#333',
    borderRadius: 24,
    gap: 8,
  },
  shuffleButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  playButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1480d9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  songsList: {
    paddingHorizontal: 10,
  },
  songRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  songIndex: {
    color: '#666',
    fontSize: 14,
    width: 24,
    textAlign: 'center',
  },
  songImage: {
    width: 48,
    height: 48,
    borderRadius: 4,
    marginLeft: 8,
  },
  songInfo: {
    flex: 1,
    marginLeft: 12,
  },
  songTitle: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '500',
  },
  songArtist: {
    color: '#888',
    fontSize: 13,
    marginTop: 2,
  },
  favoriteButton: {
    padding: 8,
  },
  songDuration: {
    color: '#666',
    fontSize: 13,
    marginRight: 4,
  },
  moreButton: {
    padding: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubtitle: {
    color: '#888',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    backgroundColor: '#1e1e1e',
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    color: '#888',
    fontSize: 13,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  textInput: {
    backgroundColor: '#2a2a2a',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
    fontSize: 16,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#333',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
  },
  saveButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#1480d9',
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default PlaylistScreen;
