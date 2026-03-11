import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Alert,
  StyleSheet,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { globalStyles } from '../styles/globalStyles';
import Header from '../components/Header';
import { globalConstants } from '../utils/constants';
import MiniPlayer from '../components/Player/MiniPlayer';
import { useAudioPlayer, Track } from '../store/audioPlayer';
import { useLibraryStore, initializeLibrary } from '../store/libraryStore';
import CreatePlaylistModal from '../components/Modals/CreatePlaylistModal';
import { UserPlaylist } from '../services/playlist/playlistService';

const TABS = ['Favorites', 'Playlists', 'Downloads'];

const LibraryScreen = () => {
  const navigation = useNavigation<any>();
  const [activeTab, setActiveTab] = useState('Favorites');
  const [isCreateModalVisible, setCreateModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Audio player store
  const { loadAndPlay } = useAudioPlayer();

  // Library store
  const {
    initialized,
    isLoading,
    songs,
    userPlaylists,
    favoriteIds,
    downloadedIds,
    downloadingIds,
    initialize,
    refreshData,
    getFavorites,
    getDownloads,
    toggleFavorite,
    deleteDownload,
    cancelDownload,
    createPlaylist,
    deletePlaylist,
    getPlaylistSongs,
    isDownloading,
    getDownloadProgress,
  } = useLibraryStore();

  // Initialize library on mount
  useEffect(() => {
    if (!initialized) {
      initializeLibrary();
    }
  }, [initialized]);

  // Refresh data when screen is focused
  useFocusEffect(
    useCallback(() => {
      if (initialized) {
        refreshData();
      }
    }, [initialized])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  const favoriteTracks = getFavorites();
  const downloadedTracks = getDownloads();
  const downloadingTracks = Object.keys(downloadingIds).map(id => {
    const track = songs.find(s => s.id === id);
    return track ? { ...track, progress: downloadingIds[id] || 0 } : null;
  }).filter(Boolean);

  type LibraryItem = {
    id: string;
    title: string;
    subtitle: string;
    image: string;
    track?: Track;
    playlist?: UserPlaylist;
    progress?: number;
    type: 'track' | 'playlist' | 'downloading' | 'download';
  };

  const getCurrentTabData = (): LibraryItem[] => {
    switch (activeTab) {
      case 'Favorites':
        return favoriteTracks.map(track => ({
          id: track.id,
          title: track.title,
          subtitle: `${track.artist} • ${track.album || ''}`,
          image: track.artwork,
          track,
          type: 'track' as const,
        }));
      case 'Playlists':
        return userPlaylists.map(playlist => ({
          id: playlist.id,
          title: playlist.name,
          subtitle: `${playlist.songs.length} songs`,
          image: playlist.artwork,
          playlist,
          type: 'playlist' as const,
        }));
      case 'Downloads':
        const downloading: LibraryItem[] = downloadingTracks.map((item: any) => ({
          id: `downloading-${item.id}`,
          title: item.title,
          subtitle: `${item.artist} • Downloading...`,
          image: item.artwork,
          track: item,
          progress: item.progress,
          type: 'downloading' as const,
        }));
        const downloaded: LibraryItem[] = downloadedTracks.map(track => ({
          id: track.id,
          title: track.title,
          subtitle: `${track.artist} • ${track.album || ''}`,
          image: track.artwork,
          track,
          type: 'download' as const,
        }));
        return [...downloading, ...downloaded];
      default:
        return [];
    }
  };

  const handleTrackPress = (track: Track) => {
    if (activeTab === 'Favorites') {
      loadAndPlay(favoriteTracks as Track[], favoriteTracks.findIndex(t => t.id === track.id));
    } else if (activeTab === 'Downloads') {
      loadAndPlay(downloadedTracks as Track[], downloadedTracks.findIndex(t => t.id === track.id));
    }
    navigation.navigate('NowPlaying');
  };

  const handlePlaylistPress = (playlist: UserPlaylist) => {
    navigation.navigate('PlaylistScreen', { playlistId: playlist.id });
  };

  const handleRemove = async (item: any) => {
    if (activeTab === 'Favorites' && item.track) {
      await toggleFavorite(item.track.id);
    } else if (activeTab === 'Downloads') {
      if (item.type === 'downloading' && item.track) {
        await cancelDownload(item.track.id);
      } else if (item.track) {
        Alert.alert(
          'Remove Download',
          `Are you sure you want to remove "${item.track.title}" from downloads?`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Remove',
              style: 'destructive',
              onPress: () => deleteDownload(item.track.id),
            },
          ]
        );
      }
    }
  };

  const handleDeletePlaylist = (playlist: UserPlaylist) => {
    Alert.alert(
      'Delete Playlist',
      `Are you sure you want to delete "${playlist.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deletePlaylist(playlist.id),
        },
      ]
    );
  };

  const handleCreatePlaylist = async (name: string, description: string) => {
    await createPlaylist(name, description);
    setCreateModalVisible(false);
  };

  const renderTab = (tab: string) => (
    <TouchableOpacity
      key={tab}
      style={[globalStyles.libraryTab, activeTab === tab && globalStyles.libraryTabActive]}
      onPress={() => setActiveTab(tab)}
    >
      <Text style={[globalStyles.libraryTabText, activeTab === tab && globalStyles.libraryTabTextActive]}>
        {tab}
      </Text>
    </TouchableOpacity>
  );

  const renderCard = ({ item }: { item: LibraryItem }) => {
    const progress = item.progress || 0;
    const isDownloadingItem = item.type === 'downloading';

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => {
          if (item.type === 'playlist' && item.playlist) {
            handlePlaylistPress(item.playlist);
          } else if (item.track && !isDownloadingItem) {
            handleTrackPress(item.track);
          }
        }}
        onLongPress={() => {
          if (item.type === 'playlist' && item.playlist) {
            handleDeletePlaylist(item.playlist);
          }
        }}
      >
        <Image source={{ uri: item.image }} style={styles.cardImage} />
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.cardSubtitle} numberOfLines={1}>{item.subtitle}</Text>
          {isDownloadingItem && (
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${progress}%` }]} />
              </View>
              <Text style={styles.progressText}>{Math.round(progress)}%</Text>
            </View>
          )}
        </View>
        {(activeTab === 'Favorites' || activeTab === 'Downloads') && item.track && (
          <TouchableOpacity
            onPress={() => handleRemove(item)}
            style={styles.removeButton}
          >
            {isDownloadingItem ? (
              <MaterialIcons name="cancel" size={24} color="#ff4444" />
            ) : (
              <MaterialIcons name="close" size={24} color="#b3b3b3" />
            )}
          </TouchableOpacity>
        )}
        {item.type === 'playlist' && (
          <MaterialIcons name="chevron-right" size={24} color="#666" />
        )}
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => {
    const config = {
      Favorites: {
        icon: 'favorite-border',
        title: 'No favorites yet',
        subtitle: 'Tap the heart icon on songs you love!',
      },
      Playlists: {
        icon: 'library-music',
        title: 'No playlists yet',
        subtitle: 'Create a playlist to organize your music',
      },
      Downloads: {
        icon: 'download',
        title: 'No downloads yet',
        subtitle: 'Download songs to listen offline',
      },
    };

    const { icon, title, subtitle } = config[activeTab as keyof typeof config];

    return (
      <View style={styles.emptyState}>
        <MaterialIcons name={icon} size={64} color="#4d4d4d" />
        <Text style={styles.emptyTitle}>{title}</Text>
        <Text style={styles.emptySubtitle}>{subtitle}</Text>
      </View>
    );
  };

  if (isLoading && !initialized) {
    return (
      <View style={[globalStyles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color="#1480d9" />
        <Text style={styles.loadingText}>Loading library...</Text>
      </View>
    );
  }

  const currentData = getCurrentTabData();

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={globalStyles.container}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#1480d9"
            colors={['#1480d9']}
          />
        }
      >
        <Header title={globalConstants.APP_NAME} />

        <View style={globalStyles.libraryTabBar}>
          {TABS.map(renderTab)}
        </View>

        <View style={globalStyles.libraryStatsRow}>
          <Text style={globalStyles.libraryStatsText}>
            {favoriteIds.length} Favorites
          </Text>
          <Text style={globalStyles.libraryStatsText}>
            {userPlaylists.length} Playlists
          </Text>
          <Text style={globalStyles.libraryStatsText}>
            {downloadedIds.length} Downloads
            {Object.keys(downloadingIds).length > 0 && ` (${Object.keys(downloadingIds).length} active)`}
          </Text>
        </View>

        {activeTab === 'Playlists' && (
          <TouchableOpacity
            style={globalStyles.createPlaylistCard}
            onPress={() => setCreateModalVisible(true)}
          >
            <View style={styles.createPlaylistIcon}>
              <MaterialIcons name="add" size={24} color="#1480d9" />
            </View>
            <Text style={styles.createPlaylistText}>Create New Playlist</Text>
          </TouchableOpacity>
        )}

        <View style={styles.listContainer}>
          <Text style={globalStyles.sectionTitle}>{activeTab}</Text>
          {currentData.length === 0 ? (
            renderEmptyState()
          ) : (
            <FlatList<LibraryItem>
              data={currentData}
              keyExtractor={(item, index) => `${item.type}-${item.id}-${index}`}
              renderItem={renderCard}
              scrollEnabled={false}
            />
          )}
        </View>

        <View style={{ height: 150 }} />
      </ScrollView>

      <MiniPlayer />

      <CreatePlaylistModal
        visible={isCreateModalVisible}
        onClose={() => setCreateModalVisible(false)}
        onCreatePlaylist={handleCreatePlaylist}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#888',
    fontSize: 14,
    marginTop: 12,
  },
  listContainer: {
    marginTop: 20,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
  },
  cardImage: {
    width: 56,
    height: 56,
    borderRadius: 6,
    backgroundColor: '#333',
  },
  cardContent: {
    flex: 1,
    marginLeft: 12,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  cardSubtitle: {
    color: '#888',
    fontSize: 13,
    marginTop: 2,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  progressBar: {
    flex: 1,
    height: 3,
    backgroundColor: '#333',
    borderRadius: 2,
    overflow: 'hidden',
    marginRight: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#1480d9',
  },
  progressText: {
    color: '#1480d9',
    fontSize: 11,
    fontWeight: '600',
    width: 35,
  },
  removeButton: {
    padding: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 50,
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
    marginTop: 8,
    textAlign: 'center',
  },
  createPlaylistIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: 'rgba(20, 128, 217, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  createPlaylistText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
});

export default LibraryScreen;
