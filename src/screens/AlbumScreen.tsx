import React from 'react';
import { View, Text, Image, FlatList, TouchableOpacity, StatusBar } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { globalStyles } from '../styles/globalStyles';
import { useAudioPlayer } from '../store/audioPlayer';
import { icons } from '../utils/constants';
import songsData from '../data/songs.json';

const AlbumScreen = () => {
  const navigation = useNavigation<any>();
  const { loadAndPlay } = useAudioPlayer();

  // Get first album from data
  const album = songsData.albums[0];
  const albumSongs = songsData.songs.filter(s => album.songs.includes(s.id));

  const playSong = async (index: number) => {
    await loadAndPlay(albumSongs, index);
    navigation.navigate('NowPlaying');
  };

  const renderSong = ({ item, index }: any) => (
    <TouchableOpacity style={globalStyles.songRow} onPress={() => playSong(index)}>
      <Text style={globalStyles.songIndex}>{index + 1}</Text>
      <View>
        <Text style={globalStyles.songTitle}>{item.title}</Text>
        <Text style={globalStyles.songArtist}>{item.artist}</Text>
      </View>
      <icons.Icon name="ellipsis-vertical" size={20} color="#ccc" style={{ marginLeft: 'auto' }} />
    </TouchableOpacity>
  );

  const renderHeader = () => (
    <View style={{ paddingTop: 60 }}>
      <TouchableOpacity style={globalStyles.backButton} onPress={() => navigation.goBack()}>
        <icons.Icon name="arrow-back" size={24} color="#fff" />
      </TouchableOpacity>

      <Image source={{ uri: album.artwork }} style={globalStyles.albumCover} />
      <Text style={globalStyles.albumTitleMain}>{album.title}</Text>
      <Text style={globalStyles.albumDescription}>By {album.artist}</Text>

      <View style={globalStyles.actionRow}>
        <TouchableOpacity style={globalStyles.playButton} onPress={() => playSong(0)}>
          <icons.Icon name="play" size={24} color="#000" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={globalStyles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#121212" />
      <FlatList
        data={albumSongs}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        renderItem={renderSong}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      />
    </View>
  );
};

export default AlbumScreen;
