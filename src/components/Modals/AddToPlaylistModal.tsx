import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  ActivityIndicator,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { UserPlaylist } from '../../services/playlist/playlistService';

interface AddToPlaylistModalProps {
  visible: boolean;
  onClose: () => void;
  playlists: UserPlaylist[];
  songId: string;
  onAddToPlaylist: (playlistId: string, songId: string) => Promise<void>;
  onCreateNew: () => void;
}

const AddToPlaylistModal: React.FC<AddToPlaylistModalProps> = ({
  visible,
  onClose,
  playlists,
  songId,
  onAddToPlaylist,
  onCreateNew,
}) => {
  const [addingTo, setAddingTo] = useState<string | null>(null);

  const handleAddToPlaylist = async (playlistId: string) => {
    try {
      setAddingTo(playlistId);
      await onAddToPlaylist(playlistId, songId);
      onClose();
    } catch (error) {
      console.error('Error adding to playlist:', error);
    } finally {
      setAddingTo(null);
    }
  };

  const isSongInPlaylist = (playlist: UserPlaylist) => {
    return playlist.songs.includes(songId);
  };

  const renderPlaylist = ({ item }: { item: UserPlaylist }) => {
    const isInPlaylist = isSongInPlaylist(item);
    const isAdding = addingTo === item.id;

    return (
      <TouchableOpacity
        style={[styles.playlistItem, isInPlaylist && styles.playlistItemDisabled]}
        onPress={() => !isInPlaylist && handleAddToPlaylist(item.id)}
        disabled={isInPlaylist || isAdding}
      >
        <Image
          source={{ uri: item.artwork || 'https://picsum.photos/100' }}
          style={styles.playlistImage}
        />
        <View style={styles.playlistInfo}>
          <Text style={styles.playlistName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.playlistSongs}>
            {item.songs.length} {item.songs.length === 1 ? 'song' : 'songs'}
          </Text>
        </View>
        {isAdding ? (
          <ActivityIndicator size="small" color="#1480d9" />
        ) : isInPlaylist ? (
          <MaterialIcons name="check-circle" size={24} color="#1480d9" />
        ) : (
          <MaterialIcons name="add-circle-outline" size={24} color="#888" />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={styles.modalContainer}>
          <View style={styles.handle} />
          
          <View style={styles.header}>
            <Text style={styles.title}>Add to Playlist</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <MaterialIcons name="close" size={24} color="#888" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.createNewButton} onPress={onCreateNew}>
            <View style={styles.createNewIcon}>
              <MaterialIcons name="add" size={24} color="#1480d9" />
            </View>
            <Text style={styles.createNewText}>Create New Playlist</Text>
          </TouchableOpacity>

          {playlists.length > 0 ? (
            <FlatList
              data={playlists}
              renderItem={renderPlaylist}
              keyExtractor={(item) => item.id}
              style={styles.list}
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <View style={styles.emptyState}>
              <MaterialIcons name="library-music" size={48} color="#333" />
              <Text style={styles.emptyText}>No playlists yet</Text>
              <Text style={styles.emptySubtext}>
                Create a playlist to start adding songs
              </Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContainer: {
    backgroundColor: '#1e1e1e',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
    paddingBottom: 30,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#333',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: {
    padding: 4,
  },
  createNewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  createNewIcon: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: 'rgba(20, 128, 217, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  createNewText: {
    color: '#1480d9',
    fontSize: 16,
    fontWeight: '500',
  },
  list: {
    paddingHorizontal: 16,
  },
  playlistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
  },
  playlistItemDisabled: {
    opacity: 0.6,
  },
  playlistImage: {
    width: 50,
    height: 50,
    borderRadius: 6,
    backgroundColor: '#333',
  },
  playlistInfo: {
    flex: 1,
    marginLeft: 12,
  },
  playlistName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  playlistSongs: {
    color: '#888',
    fontSize: 13,
    marginTop: 2,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
    marginTop: 16,
  },
  emptySubtext: {
    color: '#888',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
});

export default AddToPlaylistModal;
