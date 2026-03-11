import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  FlatList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { globalStyles } from '../../styles/globalStyles';
import { useAudioPlayer, Track } from '../../store/audioPlayer';
import MiniPlayer from '../../components/Player/MiniPlayer';
import songsData from '../../data/songs.json';

interface RecentTrack extends Track {
  playedAt: string;
}

const RecentlyPlayedScreen = () => {
  const navigation = useNavigation<any>();
  const { loadAndPlay, getRecentlyPlayed } = useAudioPlayer();
  const { songs } = songsData;

  const recentlyPlayed = getRecentlyPlayed ? getRecentlyPlayed() : [];
  
  const handlePlayTrack = (trackId: string) => {
    const track = songs.find((s) => s.id === trackId);
    if (track) {
      loadAndPlay([track], 0);
      navigation.navigate('NowPlaying');
    }
  };

  const handleClearHistory = () => {
    // This would clear the history in the audio player store
  };

  const formatPlayedTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const renderTrack = ({ item, index }: { item: RecentTrack; index: number }) => (
    <TouchableOpacity
      style={styles.trackItem}
      onPress={() => handlePlayTrack(item.id)}
    >
      <Text style={styles.trackIndex}>{index + 1}</Text>
      <Image source={{ uri: item.artwork }} style={styles.trackImage} />
      <View style={styles.trackInfo}>
        <Text style={styles.trackTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.trackSubtitle} numberOfLines={1}>
          {item.artist} • {item.album}
        </Text>
        {item.playedAt && (
          <Text style={styles.playedAt}>{formatPlayedTime(item.playedAt)}</Text>
        )}
      </View>
      <TouchableOpacity style={styles.playButton}>
        <MaterialIcons name="play-arrow" size={28} color="#1480d9" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const EmptyState = () => (
    <View style={styles.emptyState}>
      <MaterialIcons name="history" size={80} color="#333" />
      <Text style={styles.emptyTitle}>No listening history</Text>
      <Text style={styles.emptySubtitle}>
        Songs you play will appear here so you can easily find them again
      </Text>
      <TouchableOpacity
        style={styles.browseButton}
        onPress={() => navigation.navigate('Search')}
      >
        <Text style={styles.browseButtonText}>Browse Music</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <View style={globalStyles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Recently Played</Text>
          {recentlyPlayed.length > 0 ? (
            <TouchableOpacity onPress={handleClearHistory} style={styles.clearButton}>
              <Text style={styles.clearButtonText}>Clear</Text>
            </TouchableOpacity>
          ) : (
            <View style={{ width: 50 }} />
          )}
        </View>

        {recentlyPlayed.length > 0 ? (
          <FlatList
            data={recentlyPlayed}
            renderItem={renderTrack}
            keyExtractor={(item) => `${item.id}-${item.playedAt}`}
            contentContainerStyle={styles.listContent}
            ListFooterComponent={<View style={{ height: 120 }} />}
          />
        ) : (
          <EmptyState />
        )}
      </View>
      <MiniPlayer />
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: '#1F1B24',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  clearButtonText: {
    color: '#1480d9',
    fontSize: 14,
    fontWeight: '500',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 15,
  },
  trackItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
  },
  trackIndex: {
    color: '#666',
    fontSize: 14,
    width: 25,
    textAlign: 'center',
  },
  trackImage: {
    width: 55,
    height: 55,
    borderRadius: 6,
    marginLeft: 10,
  },
  trackInfo: {
    flex: 1,
    marginLeft: 15,
  },
  trackTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  trackSubtitle: {
    color: '#888',
    fontSize: 13,
    marginTop: 3,
  },
  playedAt: {
    color: '#1480d9',
    fontSize: 11,
    marginTop: 3,
  },
  playButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    marginTop: -80,
  },
  emptyTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '600',
    marginTop: 20,
  },
  emptySubtitle: {
    color: '#888',
    fontSize: 15,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 22,
  },
  browseButton: {
    backgroundColor: '#1480d9',
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 25,
    marginTop: 30,
  },
  browseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default RecentlyPlayedScreen;
