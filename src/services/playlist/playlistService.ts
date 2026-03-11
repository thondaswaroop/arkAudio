// src/services/playlist/playlistService.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ENV_CONFIG, API_ENDPOINTS } from '../../config/environment';
import apiService from '../api/apiService';

export interface UserPlaylist {
  id: string;
  name: string;
  description: string;
  artwork: string;
  songs: string[];
  createdAt: string;
  updatedAt: string;
  isUserCreated: boolean;
}

const STORAGE_KEYS = {
  USER_PLAYLISTS: '@arkAudio:userPlaylists',
  FAVORITES: '@arkAudio:favorites',
  SEEDED: '@arkAudio:defaultsSeeded',
};

class PlaylistService {
  private playlistsCache: UserPlaylist[] = [];
  private favoritesCache: string[] = [];
  private initialized: boolean = false;

  async initialize(): Promise<void> {
    if (this.initialized) return;
    
    try {
      await this.loadFromStorage();
      await this.seedDefaultPlaylists();
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize PlaylistService:', error);
    }
  }

  private async seedDefaultPlaylists(): Promise<void> {
    try {
      const alreadySeeded = await AsyncStorage.getItem(STORAGE_KEYS.SEEDED);
      if (alreadySeeded === 'v2') return;

      const songsData = require('../../data/songs.json');
      const defaultPlaylists: UserPlaylist[] = (songsData.playlists || []).map(
        (p: any) => ({
          id: p.id,
          name: p.name,
          description: p.description || '',
          artwork: '',
          songs: p.songs || [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          isUserCreated: false,
        }),
      );

      if (defaultPlaylists.length > 0) {
        const existingIds = new Set(this.playlistsCache.map(p => p.id));
        const newPlaylists = defaultPlaylists.filter(p => !existingIds.has(p.id));
        if (newPlaylists.length > 0) {
          this.playlistsCache = [...newPlaylists, ...this.playlistsCache];
        }
        await this.savePlaylistsToStorage();
      }

      await AsyncStorage.setItem(STORAGE_KEYS.SEEDED, 'v2');
    } catch (error) {
      console.error('Error seeding default playlists:', error);
    }
  }

  private async loadFromStorage(): Promise<void> {
    try {
      const [playlistsData, favoritesData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.USER_PLAYLISTS),
        AsyncStorage.getItem(STORAGE_KEYS.FAVORITES),
      ]);

      const rawPlaylists: UserPlaylist[] = playlistsData ? JSON.parse(playlistsData) : [];
      // Deduplicate playlists by id (keep first occurrence)
      const seen = new Set<string>();
      this.playlistsCache = rawPlaylists.filter(p => {
        if (seen.has(p.id)) return false;
        seen.add(p.id);
        return true;
      });

      this.favoritesCache = favoritesData ? JSON.parse(favoritesData) : [];

      // Save deduped list back if we removed duplicates
      if (this.playlistsCache.length < rawPlaylists.length) {
        await this.savePlaylistsToStorage();
      }
    } catch (error) {
      console.error('Error loading from storage:', error);
      this.playlistsCache = [];
      this.favoritesCache = [];
    }
  }

  private async savePlaylistsToStorage(): Promise<void> {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.USER_PLAYLISTS,
        JSON.stringify(this.playlistsCache)
      );
    } catch (error) {
      console.error('Error saving playlists:', error);
    }
  }

  private async saveFavoritesToStorage(): Promise<void> {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.FAVORITES,
        JSON.stringify(this.favoritesCache)
      );
    } catch (error) {
      console.error('Error saving favorites:', error);
    }
  }

  // Playlist Management
  async getUserPlaylists(): Promise<UserPlaylist[]> {
    await this.initialize();
    
    if (ENV_CONFIG.USE_LOCAL_DATA) {
      return this.playlistsCache;
    }

    try {
      const response = await apiService.get<UserPlaylist[]>(API_ENDPOINTS.USER_PLAYLISTS);
      this.playlistsCache = response.data;
      await this.savePlaylistsToStorage();
      return this.playlistsCache;
    } catch (error) {
      console.error('Error fetching playlists from API:', error);
      return this.playlistsCache;
    }
  }

  async createPlaylist(name: string, description: string = ''): Promise<UserPlaylist> {
    await this.initialize();

    const newPlaylist: UserPlaylist = {
      id: `user-playlist-${Date.now()}`,
      name,
      description,
      artwork: `https://picsum.photos/300/300?random=${Date.now()}`,
      songs: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isUserCreated: true,
    };

    if (ENV_CONFIG.USE_LOCAL_DATA) {
      this.playlistsCache.unshift(newPlaylist);
      await this.savePlaylistsToStorage();
      return newPlaylist;
    }

    try {
      const response = await apiService.post<UserPlaylist>(API_ENDPOINTS.USER_PLAYLISTS, {
        name,
        description,
      });
      this.playlistsCache.unshift(response.data);
      await this.savePlaylistsToStorage();
      return response.data;
    } catch (error) {
      console.error('Error creating playlist:', error);
      this.playlistsCache.unshift(newPlaylist);
      await this.savePlaylistsToStorage();
      return newPlaylist;
    }
  }

  async updatePlaylist(
    playlistId: string,
    updates: Partial<Pick<UserPlaylist, 'name' | 'description' | 'artwork'>>
  ): Promise<UserPlaylist | null> {
    await this.initialize();

    const index = this.playlistsCache.findIndex((p) => p.id === playlistId);
    if (index === -1) return null;

    const updatedPlaylist = {
      ...this.playlistsCache[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    if (ENV_CONFIG.USE_LOCAL_DATA) {
      this.playlistsCache[index] = updatedPlaylist;
      await this.savePlaylistsToStorage();
      return updatedPlaylist;
    }

    try {
      const response = await apiService.put<UserPlaylist>(
        `${API_ENDPOINTS.USER_PLAYLISTS}/${playlistId}`,
        updates
      );
      this.playlistsCache[index] = response.data;
      await this.savePlaylistsToStorage();
      return response.data;
    } catch (error) {
      console.error('Error updating playlist:', error);
      this.playlistsCache[index] = updatedPlaylist;
      await this.savePlaylistsToStorage();
      return updatedPlaylist;
    }
  }

  async deletePlaylist(playlistId: string): Promise<boolean> {
    await this.initialize();

    const index = this.playlistsCache.findIndex((p) => p.id === playlistId);
    if (index === -1) return false;

    if (ENV_CONFIG.USE_LOCAL_DATA) {
      this.playlistsCache.splice(index, 1);
      await this.savePlaylistsToStorage();
      return true;
    }

    try {
      await apiService.delete(`${API_ENDPOINTS.USER_PLAYLISTS}/${playlistId}`);
      this.playlistsCache.splice(index, 1);
      await this.savePlaylistsToStorage();
      return true;
    } catch (error) {
      console.error('Error deleting playlist:', error);
      this.playlistsCache.splice(index, 1);
      await this.savePlaylistsToStorage();
      return true;
    }
  }

  async addSongToPlaylist(playlistId: string, songId: string): Promise<boolean> {
    await this.initialize();

    const playlist = this.playlistsCache.find((p) => p.id === playlistId);
    if (!playlist) return false;

    if (playlist.songs.includes(songId)) return true;

    playlist.songs.push(songId);
    playlist.updatedAt = new Date().toISOString();

    if (ENV_CONFIG.USE_LOCAL_DATA) {
      await this.savePlaylistsToStorage();
      return true;
    }

    try {
      await apiService.post(`${API_ENDPOINTS.USER_PLAYLISTS}/${playlistId}/songs`, {
        songId,
      });
      await this.savePlaylistsToStorage();
      return true;
    } catch (error) {
      console.error('Error adding song to playlist:', error);
      await this.savePlaylistsToStorage();
      return true;
    }
  }

  async removeSongFromPlaylist(playlistId: string, songId: string): Promise<boolean> {
    await this.initialize();

    const playlist = this.playlistsCache.find((p) => p.id === playlistId);
    if (!playlist) return false;

    const songIndex = playlist.songs.indexOf(songId);
    if (songIndex === -1) return true;

    playlist.songs.splice(songIndex, 1);
    playlist.updatedAt = new Date().toISOString();

    if (ENV_CONFIG.USE_LOCAL_DATA) {
      await this.savePlaylistsToStorage();
      return true;
    }

    try {
      await apiService.delete(`${API_ENDPOINTS.USER_PLAYLISTS}/${playlistId}/songs/${songId}`);
      await this.savePlaylistsToStorage();
      return true;
    } catch (error) {
      console.error('Error removing song from playlist:', error);
      await this.savePlaylistsToStorage();
      return true;
    }
  }

  async reorderPlaylistSongs(playlistId: string, songIds: string[]): Promise<boolean> {
    await this.initialize();

    const playlist = this.playlistsCache.find((p) => p.id === playlistId);
    if (!playlist) return false;

    playlist.songs = songIds;
    playlist.updatedAt = new Date().toISOString();
    await this.savePlaylistsToStorage();
    return true;
  }

  // Favorites Management
  async getFavorites(): Promise<string[]> {
    await this.initialize();
    
    if (ENV_CONFIG.USE_LOCAL_DATA) {
      return this.favoritesCache;
    }

    try {
      const response = await apiService.get<string[]>(API_ENDPOINTS.FAVORITES);
      this.favoritesCache = response.data;
      await this.saveFavoritesToStorage();
      return this.favoritesCache;
    } catch (error) {
      console.error('Error fetching favorites:', error);
      return this.favoritesCache;
    }
  }

  async addToFavorites(songId: string): Promise<boolean> {
    await this.initialize();

    if (this.favoritesCache.includes(songId)) return true;

    this.favoritesCache.unshift(songId);

    if (ENV_CONFIG.USE_LOCAL_DATA) {
      await this.saveFavoritesToStorage();
      return true;
    }

    try {
      await apiService.post(API_ENDPOINTS.FAVORITES, { songId });
      await this.saveFavoritesToStorage();
      return true;
    } catch (error) {
      console.error('Error adding to favorites:', error);
      await this.saveFavoritesToStorage();
      return true;
    }
  }

  async removeFromFavorites(songId: string): Promise<boolean> {
    await this.initialize();

    const index = this.favoritesCache.indexOf(songId);
    if (index === -1) return true;

    this.favoritesCache.splice(index, 1);

    if (ENV_CONFIG.USE_LOCAL_DATA) {
      await this.saveFavoritesToStorage();
      return true;
    }

    try {
      await apiService.delete(`${API_ENDPOINTS.FAVORITES}/${songId}`);
      await this.saveFavoritesToStorage();
      return true;
    } catch (error) {
      console.error('Error removing from favorites:', error);
      await this.saveFavoritesToStorage();
      return true;
    }
  }

  isFavorite(songId: string): boolean {
    return this.favoritesCache.includes(songId);
  }

  async toggleFavorite(songId: string): Promise<boolean> {
    if (this.isFavorite(songId)) {
      await this.removeFromFavorites(songId);
      return false;
    } else {
      await this.addToFavorites(songId);
      return true;
    }
  }

  // Clear all data
  async clearAllData(): Promise<void> {
    this.playlistsCache = [];
    this.favoritesCache = [];
    await Promise.all([
      AsyncStorage.removeItem(STORAGE_KEYS.USER_PLAYLISTS),
      AsyncStorage.removeItem(STORAGE_KEYS.FAVORITES),
    ]);
  }
}

export default new PlaylistService();
