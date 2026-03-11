// src/screens/Home/HomeScreen.tsx
import React from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAudioPlayer, Track } from '../../store/audioPlayer';
import { useLibraryStore } from '../../store/libraryStore';
import { UserPlaylist } from '../../services/playlist/playlistService';
import MiniPlayer from '../../components/Player/MiniPlayer';
import Banners from '../../components/Banners';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import songsData from '../../data/songs.json';
import { PREMIUM_ENABLED } from '../../utils/constants';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const QUICK_CARD_WIDTH = (SCREEN_WIDTH - 20 * 2 - 10) / 2;

const PlaylistMosaic = ({
  songIds,
  size,
}: {
  songIds: string[];
  size: number;
}) => {
  const artworks = songIds
    .slice(0, 4)
    .map(id => {
      const song = songsData.songs.find(s => s.id === id);
      return song?.artwork;
    })
    .filter(Boolean) as string[];

  if (artworks.length === 0) {
    return (
      <View style={[styles.mosaicContainer, { width: size, height: size }]}>
        <MaterialIcons name="queue-music" size={size * 0.4} color="#666" />
      </View>
    );
  }

  if (artworks.length === 1) {
    return (
      <Image
        source={{ uri: artworks[0] }}
        style={{ width: size, height: size, borderRadius: 8 }}
      />
    );
  }

  const half = size / 2;

  return (
    <View style={[styles.mosaicContainer, { width: size, height: size }]}>
      <Image source={{ uri: artworks[0] }} style={{ width: half, height: half }} />
      <Image source={{ uri: artworks[1] || artworks[0] }} style={{ width: half, height: half }} />
      <Image source={{ uri: artworks[2] || artworks[0] }} style={{ width: half, height: half }} />
      <Image source={{ uri: artworks[3] || artworks[1] || artworks[0] }} style={{ width: half, height: half }} />
    </View>
  );
};

const HomeScreen = () => {
  const navigation = useNavigation<any>();
  const { loadAndPlay, recentlyPlayed } = useAudioPlayer();
  const { userPlaylists } = useLibraryStore();

  const { songs, albums } = songsData;
  const allTracks = songs as Track[];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const handlePlaySong = (songId: string) => {
    const index = allTracks.findIndex(s => s.id === songId);
    if (index >= 0) {
      loadAndPlay(allTracks, index);
      navigation.navigate('NowPlaying');
    }
  };

  const handlePlayPlaylist = (playlist: UserPlaylist) => {
    navigation.navigate('Playlist', { playlistId: playlist.id });
  };

  const handleAlbumClick = (albumId: string) => {
    navigation.navigate('Album', { albumId });
  };

  // Build quick access items: mix of playlists and albums (max 6)
  const quickAccessItems: {
    key: string;
    id: string;
    title: string;
    artwork?: string;
    type: 'playlist' | 'album';
    songIds?: string[];
  }[] = [];

  userPlaylists.slice(0, 4).forEach((p, i) => {
    quickAccessItems.push({
      key: `pl-${p.id}-${i}`,
      id: p.id,
      title: p.name,
      type: 'playlist',
      songIds: p.songs,
    });
  });
  albums.slice(0, 6 - quickAccessItems.length).forEach((a, i) => {
    quickAccessItems.push({
      key: `al-${a.id}-${i}`,
      id: a.id,
      title: a.title,
      artwork: a.artwork,
      type: 'album',
    });
  });

  const renderQuickAccessCard = (item: (typeof quickAccessItems)[0]) => (
    <TouchableOpacity
      key={item.key}
      style={styles.quickCard}
      onPress={() => {
        if (item.type === 'playlist') {
          const playlist = userPlaylists.find(p => p.id === item.id);
          if (playlist) handlePlayPlaylist(playlist);
        } else {
          handleAlbumClick(item.id);
        }
      }}
      activeOpacity={0.7}
    >
      {item.type === 'playlist' && item.songIds ? (
        <PlaylistMosaic songIds={item.songIds} size={48} />
      ) : (
        <Image source={{ uri: item.artwork }} style={styles.quickCardImage} />
      )}
      <Text style={styles.quickCardTitle} numberOfLines={2}>
        {item.title}
      </Text>
    </TouchableOpacity>
  );

  const renderPlaylistCard = ({ item }: { item: UserPlaylist }) => (
    <TouchableOpacity
      style={styles.playlistCard}
      onPress={() => handlePlayPlaylist(item)}
      activeOpacity={0.7}
    >
      <PlaylistMosaic songIds={item.songs} size={140} />
      <Text style={styles.playlistName} numberOfLines={1}>
        {item.name}
      </Text>
      <Text style={styles.playlistMeta} numberOfLines={1}>
        {item.songs.length} {item.songs.length === 1 ? 'song' : 'songs'}
      </Text>
    </TouchableOpacity>
  );

  const renderSongCard = ({ item }: any) => (
    <TouchableOpacity
      style={styles.songCard}
      onPress={() => handlePlaySong(item.id)}
    >
      <Image source={{ uri: item.artwork }} style={styles.songImage} />
      <Text style={styles.songTitle} numberOfLines={1}>{item.title}</Text>
      <Text style={styles.songArtist} numberOfLines={1}>{item.artist}</Text>
    </TouchableOpacity>
  );

  const renderAlbumCard = ({ item }: any) => (
    <TouchableOpacity
      style={styles.albumCard}
      onPress={() => handleAlbumClick(item.id)}
    >
      <Image source={{ uri: item.artwork }} style={styles.albumImage} />
      <Text style={styles.albumTitle} numberOfLines={1}>{item.title}</Text>
      <Text style={styles.albumArtist} numberOfLines={1}>{item.artist}</Text>
    </TouchableOpacity>
  );

  const bannerData = [
    { id: '1', img: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=800', url: '' },
    { id: '2', img: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=800', url: '' },
    { id: '3', img: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800', url: '' },
  ];

  const recentSongs = (() => {
    if (recentlyPlayed.length > 0) {
      const seen = new Set<string>();
      return recentlyPlayed.filter(t => {
        if (seen.has(t.id)) return false;
        seen.add(t.id);
        return true;
      }).slice(0, 6);
    }
    return songs.slice(0, 5);
  })();

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{getGreeting()}</Text>
          {PREMIUM_ENABLED && (
            <TouchableOpacity
              style={styles.premiumButton}
              onPress={() => navigation.navigate('Premium')}
            >
              <MaterialIcons name="stars" size={20} color="#fff" />
              <Text style={styles.premiumText}>Premium</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Banners */}
        <View style={{ margin:10 }}>
          <Banners data={bannerData} />
        </View>

        {/* Your Playlists */}
        {userPlaylists.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Your Playlists</Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('Library')}
                style={{ paddingRight: 20 }}
              >
                <Text style={styles.seeAllText}>See all</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              horizontal
              data={userPlaylists}
              renderItem={renderPlaylistCard}
              keyExtractor={(item, index) => `home-pl-${item.id}-${index}`}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            />
          </View>
        )}

        {/* Recently Played / Trending */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {recentlyPlayed.length > 0 ? 'Recently Played' : 'Trending Now'}
          </Text>
          <FlatList
            horizontal
            data={recentSongs}
            renderItem={renderSongCard}
            keyExtractor={(item, index) => `recent-${item.id}-${index}`}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
          />
        </View>

        {/* Albums */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Albums</Text>
          <FlatList
            horizontal
            data={albums}
            renderItem={renderAlbumCard}
            keyExtractor={item => `album-${item.id}`}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
          />
        </View>

        {/* All Songs */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>All Songs</Text>
          {songs.map(song => (
            <TouchableOpacity
              key={`allsongs-${song.id}`}
              style={styles.songRow}
              onPress={() => handlePlaySong(song.id)}
            >
              <Image source={{ uri: song.artwork }} style={styles.songRowImage} />
              <View style={styles.songRowInfo}>
                <Text style={styles.songRowTitle} numberOfLines={1}>{song.title}</Text>
                <Text style={styles.songRowArtist} numberOfLines={1}>{song.artist}</Text>
              </View>
              <MaterialIcons name="play-arrow" size={28} color="#b3b3b3" />
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 150 }} />
      </ScrollView>

      <MiniPlayer />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 15,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '700',
  },
  premiumButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1480d9',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  premiumText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  quickAccessGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    gap: 10,
  },
  quickCard: {
    width: QUICK_CARD_WIDTH,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#282828',
    borderRadius: 6,
    overflow: 'hidden',
    height: 48,
  },
  quickCardImage: {
    width: 48,
    height: 48,
  },
  quickCardTitle: {
    flex: 1,
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 10,
  },
  mosaicContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    marginBottom: 28,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 0,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  seeAllText: {
    color: '#1480d9',
    fontSize: 14,
    fontWeight: '600',
  },
  horizontalList: {
    paddingHorizontal: 15,
  },
  playlistCard: {
    width: 150,
    marginHorizontal: 5,
  },
  playlistName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  playlistMeta: {
    color: '#b3b3b3',
    fontSize: 12,
    marginTop: 2,
  },
  songCard: {
    width: 140,
    marginHorizontal: 5,
  },
  songImage: {
    width: 140,
    height: 140,
    borderRadius: 8,
    marginBottom: 8,
  },
  songTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  songArtist: {
    color: '#b3b3b3',
    fontSize: 12,
  },
  albumCard: {
    width: 160,
    marginHorizontal: 5,
  },
  albumImage: {
    width: 160,
    height: 160,
    borderRadius: 8,
    marginBottom: 8,
  },
  albumTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  albumArtist: {
    color: '#b3b3b3',
    fontSize: 12,
  },
  songRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  songRowImage: {
    width: 50,
    height: 50,
    borderRadius: 4,
    marginRight: 12,
  },
  songRowInfo: {
    flex: 1,
  },
  songRowTitle: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 4,
  },
  songRowArtist: {
    color: '#b3b3b3',
    fontSize: 13,
  },
});

export default HomeScreen;
