// src/store/libraryStore.ts
import { create } from 'zustand';
import playlistService, { UserPlaylist } from '../services/playlist/playlistService';
import dataService, { Album } from '../services/data/dataService';
import { Track } from './audioPlayer';
import { downloadService } from '../services/downloadService';

interface LibraryState {
  // Data
  songs: Track[];
  albums: Album[];
  userPlaylists: UserPlaylist[];
  favoriteIds: string[];
  downloadedIds: string[];
  downloadingIds: Record<string, number>;

  // Loading states
  isLoading: boolean;
  isSongsLoading: boolean;
  isPlaylistsLoading: boolean;
  error: string | null;

  // Initialized flag
  initialized: boolean;

  // Actions
  initialize: () => Promise<void>;
  refreshData: () => Promise<void>;
  
  // Songs
  getSongs: () => Track[];
  getSongById: (id: string) => Track | undefined;
  getAlbums: () => Album[];
  getAlbumById: (id: string) => Album | undefined;
  getAlbumSongs: (albumId: string) => Track[];

  // Playlists
  getPlaylists: () => UserPlaylist[];
  getPlaylistById: (id: string) => UserPlaylist | undefined;
  getPlaylistSongs: (playlistId: string) => Track[];
  createPlaylist: (name: string, description?: string) => Promise<UserPlaylist>;
  updatePlaylist: (id: string, updates: Partial<Pick<UserPlaylist, 'name' | 'description' | 'artwork'>>) => Promise<void>;
  deletePlaylist: (id: string) => Promise<void>;
  addSongToPlaylist: (playlistId: string, songId: string) => Promise<void>;
  removeSongFromPlaylist: (playlistId: string, songId: string) => Promise<void>;

  // Favorites
  getFavorites: () => Track[];
  isFavorite: (songId: string) => boolean;
  toggleFavorite: (songId: string) => Promise<void>;

  // Downloads
  getDownloads: () => Track[];
  isDownloaded: (songId: string) => boolean;
  isDownloading: (songId: string) => boolean;
  getDownloadProgress: (songId: string) => number;
  startDownload: (track: Track) => Promise<void>;
  cancelDownload: (songId: string) => Promise<void>;
  deleteDownload: (songId: string) => Promise<void>;
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  // Initial state
  songs: [],
  albums: [],
  userPlaylists: [],
  favoriteIds: [],
  downloadedIds: [],
  downloadingIds: {},
  isLoading: false,
  isSongsLoading: false,
  isPlaylistsLoading: false,
  error: null,
  initialized: false,

  initialize: async () => {
    if (get().initialized) return;

    try {
      set({ isLoading: true, error: null });

      // Load all data in parallel
      const [songs, albums, playlists, favorites] = await Promise.all([
        dataService.getSongs(),
        dataService.getAlbums(),
        playlistService.getUserPlaylists(),
        playlistService.getFavorites(),
      ]);

      // Get downloaded track IDs
      const downloadedTracks = downloadService.getAllDownloadedTracks();
      const downloadedIds = downloadedTracks.map(t => t.trackId);

      set({
        songs,
        albums,
        userPlaylists: playlists,
        favoriteIds: favorites,
        downloadedIds,
        isLoading: false,
        initialized: true,
      });

      console.log('📚 Library initialized:', {
        songs: songs.length,
        albums: albums.length,
        playlists: playlists.length,
        favorites: favorites.length,
        downloads: downloadedIds.length,
      });
    } catch (error: any) {
      console.error('Error initializing library:', error);
      set({ isLoading: false, error: error.message });
    }
  },

  refreshData: async () => {
    try {
      set({ isLoading: true, error: null });

      const [songs, albums, playlists, favorites] = await Promise.all([
        dataService.getSongs(true),
        dataService.getAlbums(true),
        playlistService.getUserPlaylists(),
        playlistService.getFavorites(),
      ]);

      const downloadedTracks = downloadService.getAllDownloadedTracks();
      const downloadedIds = downloadedTracks.map(t => t.trackId);

      set({
        songs,
        albums,
        userPlaylists: playlists,
        favoriteIds: favorites,
        downloadedIds,
        isLoading: false,
      });
    } catch (error: any) {
      console.error('Error refreshing data:', error);
      set({ isLoading: false, error: error.message });
    }
  },

  // Songs
  getSongs: () => get().songs,
  
  getSongById: (id: string) => get().songs.find(s => s.id === id),
  
  getAlbums: () => get().albums,
  
  getAlbumById: (id: string) => get().albums.find(a => a.id === id),
  
  getAlbumSongs: (albumId: string) => {
    const album = get().albums.find(a => a.id === albumId);
    if (!album) return [];
    return get().songs.filter(s => album.songs.includes(s.id));
  },

  // Playlists
  getPlaylists: () => get().userPlaylists,

  getPlaylistById: (id: string) => get().userPlaylists.find(p => p.id === id),

  getPlaylistSongs: (playlistId: string) => {
    const playlist = get().userPlaylists.find(p => p.id === playlistId);
    if (!playlist) return [];
    return get().songs.filter(s => playlist.songs.includes(s.id));
  },

  createPlaylist: async (name: string, description: string = '') => {
    try {
      const newPlaylist = await playlistService.createPlaylist(name, description);
      set(state => ({
        userPlaylists: [newPlaylist, ...state.userPlaylists],
      }));
      console.log('📝 Playlist created:', newPlaylist.name);
      return newPlaylist;
    } catch (error) {
      console.error('Error creating playlist:', error);
      throw error;
    }
  },

  updatePlaylist: async (id: string, updates) => {
    try {
      const updatedPlaylist = await playlistService.updatePlaylist(id, updates);
      if (updatedPlaylist) {
        set(state => ({
          userPlaylists: state.userPlaylists.map(p =>
            p.id === id ? updatedPlaylist : p
          ),
        }));
      }
    } catch (error) {
      console.error('Error updating playlist:', error);
      throw error;
    }
  },

  deletePlaylist: async (id: string) => {
    try {
      await playlistService.deletePlaylist(id);
      set(state => ({
        userPlaylists: state.userPlaylists.filter(p => p.id !== id),
      }));
      console.log('🗑️ Playlist deleted');
    } catch (error) {
      console.error('Error deleting playlist:', error);
      throw error;
    }
  },

  addSongToPlaylist: async (playlistId: string, songId: string) => {
    try {
      await playlistService.addSongToPlaylist(playlistId, songId);
      set(state => ({
        userPlaylists: state.userPlaylists.map(p => {
          if (p.id === playlistId && !p.songs.includes(songId)) {
            return { ...p, songs: [...p.songs, songId] };
          }
          return p;
        }),
      }));
      console.log('➕ Song added to playlist');
    } catch (error) {
      console.error('Error adding song to playlist:', error);
      throw error;
    }
  },

  removeSongFromPlaylist: async (playlistId: string, songId: string) => {
    try {
      await playlistService.removeSongFromPlaylist(playlistId, songId);
      set(state => ({
        userPlaylists: state.userPlaylists.map(p => {
          if (p.id === playlistId) {
            return { ...p, songs: p.songs.filter(id => id !== songId) };
          }
          return p;
        }),
      }));
      console.log('➖ Song removed from playlist');
    } catch (error) {
      console.error('Error removing song from playlist:', error);
      throw error;
    }
  },

  // Favorites
  getFavorites: () => {
    const { songs, favoriteIds } = get();
    return songs.filter(s => favoriteIds.includes(s.id));
  },

  isFavorite: (songId: string) => get().favoriteIds.includes(songId),

  toggleFavorite: async (songId: string) => {
    const { favoriteIds } = get();
    const isFav = favoriteIds.includes(songId);

    try {
      if (isFav) {
        await playlistService.removeFromFavorites(songId);
        set(state => ({
          favoriteIds: state.favoriteIds.filter(id => id !== songId),
        }));
        console.log('💔 Removed from favorites');
      } else {
        await playlistService.addToFavorites(songId);
        set(state => ({
          favoriteIds: [songId, ...state.favoriteIds],
        }));
        console.log('❤️ Added to favorites');
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      throw error;
    }
  },

  // Downloads
  getDownloads: () => {
    const { songs, downloadedIds } = get();
    return songs.filter(s => downloadedIds.includes(s.id));
  },

  isDownloaded: (songId: string) => get().downloadedIds.includes(songId),

  isDownloading: (songId: string) => songId in get().downloadingIds,

  getDownloadProgress: (songId: string) => get().downloadingIds[songId] || 0,

  startDownload: async (track: Track) => {
    const { downloadedIds, downloadingIds } = get();
    
    if (downloadedIds.includes(track.id) || track.id in downloadingIds) {
      return;
    }

    try {
      set({ downloadingIds: { ...downloadingIds, [track.id]: 0 }, error: null });

      await downloadService.downloadTrack(
        {
          id: track.id,
          title: track.title,
          artist: track.artist,
          album: track.album,
          duration: track.duration || 0,
          url: track.url,
          artwork: track.artwork,
        },
        (progress) => {
          set({
            downloadingIds: {
              ...get().downloadingIds,
              [track.id]: Math.round(progress.progress),
            },
          });
        }
      );

      set(state => {
        const { [track.id]: _, ...rest } = state.downloadingIds;
        return {
          downloadedIds: [...state.downloadedIds, track.id],
          downloadingIds: rest,
        };
      });
    } catch (error: any) {
      const errorMsg = error?.message || 'Download failed';
      console.error('Download error:', errorMsg);
      set(state => {
        const { [track.id]: _, ...rest } = state.downloadingIds;
        return { downloadingIds: rest, error: errorMsg };
      });
      throw error;
    }
  },

  cancelDownload: async (songId: string) => {
    try {
      await downloadService.cancelDownload(songId);
      set(state => {
        const { [songId]: _, ...rest } = state.downloadingIds;
        return { downloadingIds: rest };
      });
    } catch (error) {
      console.error('Error canceling download:', error);
    }
  },

  deleteDownload: async (songId: string) => {
    try {
      await downloadService.deleteDownload(songId);
      set(state => ({
        downloadedIds: state.downloadedIds.filter(id => id !== songId),
      }));
      console.log('🗑️ Download deleted');
    } catch (error) {
      console.error('Error deleting download:', error);
    }
  },
}));

// Initialize library when imported
export const initializeLibrary = async () => {
  await useLibraryStore.getState().initialize();
};
