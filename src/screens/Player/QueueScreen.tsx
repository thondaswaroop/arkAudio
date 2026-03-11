// src/screens/Player/QueueScreen.tsx
import React from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useAudioPlayer } from '../../store/audioPlayer';

const QueueScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { queue, currentIndex, currentTrack, loadAndPlay } = useAudioPlayer();

  const handleTrackPress = (index: number) => {
    loadAndPlay(queue, index);
    navigation.goBack();
  };

  const renderTrack = ({ item, index }: any) => {
    const isCurrentTrack = index === currentIndex;

    return (
      <TouchableOpacity
        style={[styles.trackItem, isCurrentTrack && styles.currentTrackItem]}
        onPress={() => handleTrackPress(index)}
      >
        <View style={styles.trackNumber}>
          {isCurrentTrack ? (
            <MaterialIcons name="equalizer" size={24} color="#1480d9" />
          ) : (
            <Text style={styles.trackNumberText}>{index + 1}</Text>
          )}
        </View>

        <Image source={{ uri: item.artwork }} style={styles.trackImage} />

        <View style={styles.trackInfo}>
          <Text
            style={[styles.trackTitle, isCurrentTrack && styles.currentTrackTitle]}
            numberOfLines={1}
          >
            {item.title}
          </Text>
          <Text style={styles.trackArtist} numberOfLines={1}>
            {item.artist}
          </Text>
        </View>

        <TouchableOpacity style={styles.menuButton}>
          <MaterialIcons name="more-vert" size={24} color="#b3b3b3" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="keyboard-arrow-down" size={32} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Queue</Text>
          <Text style={styles.headerSubtitle}>
            {queue.length} {queue.length === 1 ? 'song' : 'songs'}
          </Text>
        </View>
        <TouchableOpacity>
          <MaterialIcons name="clear-all" size={28} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Now Playing Section */}
      {currentTrack && (
        <View style={styles.nowPlayingSection}>
          <Text style={styles.sectionTitle}>Now Playing</Text>
          <View style={styles.nowPlayingCard}>
            <Image
              source={{ uri: currentTrack.artwork }}
              style={styles.nowPlayingImage}
            />
            <View style={styles.nowPlayingInfo}>
              <Text style={styles.nowPlayingTitle} numberOfLines={1}>
                {currentTrack.title}
              </Text>
              <Text style={styles.nowPlayingArtist} numberOfLines={1}>
                {currentTrack.artist}
              </Text>
            </View>
            <MaterialIcons name="equalizer" size={28} color="#1480d9" />
          </View>
        </View>
      )}

      {/* Queue List */}
      <View style={styles.queueSection}>
        <Text style={styles.sectionTitle}>Next in Queue</Text>
        <FlatList
          data={queue.slice(currentIndex + 1)}
          renderItem={({ item, index }) =>
            renderTrack({ item, index: index + currentIndex + 1 })
          }
          keyExtractor={(item, index) => `${item.id}-${index}`}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <MaterialIcons name="queue-music" size={64} color="#4d4d4d" />
              <Text style={styles.emptyText}>Queue is empty</Text>
              <Text style={styles.emptySubtext}>
                Add songs to your queue to see them here
              </Text>
            </View>
          }
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: '#b3b3b3',
    fontSize: 13,
    marginTop: 2,
  },
  nowPlayingSection: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#282828',
  },
  sectionTitle: {
    color: '#b3b3b3',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  nowPlayingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#282828',
    borderRadius: 8,
    padding: 12,
  },
  nowPlayingImage: {
    width: 60,
    height: 60,
    borderRadius: 4,
    marginRight: 12,
  },
  nowPlayingInfo: {
    flex: 1,
  },
  nowPlayingTitle: {
    color: '#1480d9',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  nowPlayingArtist: {
    color: '#b3b3b3',
    fontSize: 14,
  },
  queueSection: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  listContent: {
    paddingBottom: 20,
  },
  trackItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 8,
  },
  currentTrackItem: {
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    paddingHorizontal: 8,
  },
  trackNumber: {
    width: 30,
    alignItems: 'center',
    marginRight: 8,
  },
  trackNumberText: {
    color: '#b3b3b3',
    fontSize: 14,
    fontWeight: '500',
  },
  trackImage: {
    width: 50,
    height: 50,
    borderRadius: 4,
    marginRight: 12,
  },
  trackInfo: {
    flex: 1,
  },
  trackTitle: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 4,
  },
  currentTrackTitle: {
    color: '#1480d9',
  },
  trackArtist: {
    color: '#b3b3b3',
    fontSize: 13,
  },
  menuButton: {
    padding: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 15,
  },
  emptySubtext: {
    color: '#b3b3b3',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
});

export default QueueScreen;
