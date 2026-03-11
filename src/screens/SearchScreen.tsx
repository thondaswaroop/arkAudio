import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, FlatList, Image, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { globalConstants } from '../utils/constants';
import { globalStyles } from '../styles/globalStyles';
import Header from '../components/Header';
import MiniPlayer from '../components/Player/MiniPlayer';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useAudioPlayer } from '../store/audioPlayer';
import songsData from '../data/songs.json';

const categories = [
  { id: '1', title: 'Podcasts', type: 'audio' },
  { id: '2', title: 'Made For You', type: 'personalized' },
  { id: '3', title: 'Charts', type: 'trending' },
  { id: '4', title: 'New Releases', type: 'fresh' },
  { id: '5', title: 'Discover', type: 'explore' },
  { id: '6', title: 'Live Events', type: 'event' },
  { id: '7', title: 'Bollywood', type: 'genre' },
  { id: '8', title: 'Punjabi', type: 'genre' },
  { id: '9', title: 'Tamil', type: 'genre' },
  { id: '10', title: 'Telugu', type: 'genre' },
  { id: '11', title: 'Workout', type: 'mood' },
  { id: '12', title: 'Indie', type: 'genre' },
];

const colors = ['#1480d9','#b19cd9','#ff69b4','#ff1a4b','#2c3e50','#2100ff','#9b59b6','#e74c3c','#34495e','#a29bfe','#00cec9','#fd79a8','#e17055','#fab1a0','#55efc4','#ffeaa7'];
const pick = () => colors[Math.floor(Math.random()*colors.length)];

const dummySearchResults = [
  { id: '1', title: 'Top Hits 2025' },
  { id: '2', title: 'Daily Mix' },
  { id: '3', title: 'Lofi Beats' },
  { id: '4', title: 'Chill Vibes' },
  { id: '5', title: 'Trending Now' },
];

const SearchScreen = () => {
  const navigation = useNavigation<any>();
  const [searchTerm, setSearchTerm] = useState('');
  const { loadAndPlay } = useAudioPlayer();
  const { songs, albums } = songsData;

  // Filter songs and albums based on search term
  const searchResults = searchTerm.trim() === '' ? { songs: [], albums: [] } : {
    songs: songs.filter(song => 
      song.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      song.artist.toLowerCase().includes(searchTerm.toLowerCase()) ||
      song.album.toLowerCase().includes(searchTerm.toLowerCase())
    ),
    albums: albums.filter(album =>
      album.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      album.artist.toLowerCase().includes(searchTerm.toLowerCase())
    ),
  };

  const handlePlaySong = (songId: string) => {
    const index = songs.findIndex(s => s.id === songId);
    if (index >= 0) {
      loadAndPlay(songs as any[], index);
      navigation.navigate('NowPlaying');
    }
  };

  const handleAlbumClick = (albumId: string) => {
    navigation.navigate('Album', { albumId });
  };

  const renderCategory = ({ item }: any) => (
    <TouchableOpacity key={item.id} style={[globalStyles.searchCategoryBox, { backgroundColor: pick() }]} onPress={() => {}}>
      <Text style={globalStyles.searchCategoryText}>{item.title}</Text>
    </TouchableOpacity>
  );

  const renderSearchResult = ({ item }: any) => (
    <TouchableOpacity style={{ padding: 15, borderBottomColor: '#333', borderBottomWidth: 1 }} onPress={() => {}}>
      <Text style={{ color: '#fff', fontSize: 16 }}>{item.title}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={globalStyles.container}>
        <Header title="Search" />
        
        <View style={globalStyles.searchBarContainer}>
          <MaterialIcons name="search" size={24} color="#000" style={{ marginRight: 10 }} />
          <TextInput
            style={globalStyles.searchInput}
            placeholder="What do you want to listen to?"
            placeholderTextColor="#b3b3b3"
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
          {searchTerm.length > 0 && (
            <TouchableOpacity onPress={() => setSearchTerm('')}>
              <MaterialIcons name="close" size={24} color="#b3b3b3" />
            </TouchableOpacity>
          )}
        </View>

        {searchTerm.trim() === '' ? (
          <>
            <Text style={[globalStyles.sectionTitle, { marginTop: 20 }]}>Browse All</Text>
            <FlatList
              data={categories}
              numColumns={2}
              renderItem={renderCategory}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          </>
        ) : (
          <>
            {/* Songs Results */}
            {searchResults.songs.length > 0 && (
              <View style={{ marginTop: 20 }}>
                <Text style={globalStyles.sectionTitle}>Songs</Text>
                {searchResults.songs.map((song) => (
                  <TouchableOpacity
                    key={song.id}
                    style={styles.resultItem}
                    onPress={() => handlePlaySong(song.id)}
                  >
                    <Image source={{ uri: song.artwork }} style={styles.resultImage} />
                    <View style={styles.resultInfo}>
                      <Text style={styles.resultTitle} numberOfLines={1}>{song.title}</Text>
                      <Text style={styles.resultSubtitle} numberOfLines={1}>
                        Song • {song.artist}
                      </Text>
                    </View>
                    <MaterialIcons name="play-circle-filled" size={40} color="#1480d9" />
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Albums Results */}
            {searchResults.albums.length > 0 && (
              <View style={{ marginTop: 20 }}>
                <Text style={globalStyles.sectionTitle}>Albums</Text>
                {searchResults.albums.map((album) => (
                  <TouchableOpacity
                    key={album.id}
                    style={styles.resultItem}
                    onPress={() => handleAlbumClick(album.id)}
                  >
                    <Image source={{ uri: album.artwork }} style={styles.resultImage} />
                    <View style={styles.resultInfo}>
                      <Text style={styles.resultTitle} numberOfLines={1}>{album.title}</Text>
                      <Text style={styles.resultSubtitle} numberOfLines={1}>
                        Album • {album.artist}
                      </Text>
                    </View>
                    <MaterialIcons name="album" size={24} color="#b3b3b3" />
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* No Results */}
            {searchResults.songs.length === 0 && searchResults.albums.length === 0 && (
              <View style={styles.noResults}>
                <MaterialIcons name="search-off" size={64} color="#4d4d4d" />
                <Text style={styles.noResultsText}>No results found</Text>
                <Text style={styles.noResultsSubtext}>
                  Try searching with different keywords
                </Text>
              </View>
            )}
          </>
        )}

        <View style={{ height: 150 }} />
      </ScrollView>
      <MiniPlayer />
    </View>
  );
};

const styles = StyleSheet.create({
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    marginHorizontal: 15,
    marginVertical: 5,
  },
  resultImage: {
    width: 60,
    height: 60,
    borderRadius: 4,
    marginRight: 15,
  },
  resultInfo: {
    flex: 1,
  },
  resultTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  resultSubtitle: {
    color: '#b3b3b3',
    fontSize: 13,
  },
  noResults: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  noResultsText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
    marginTop: 20,
  },
  noResultsSubtext: {
    color: '#b3b3b3',
    fontSize: 14,
    marginTop: 8,
  },
});

export default SearchScreen;
