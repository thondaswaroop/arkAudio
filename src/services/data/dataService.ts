// src/services/data/dataService.ts
import apiService from '../api/apiService';
import { ENV_CONFIG, API_ENDPOINTS } from '../../config/environment';
import songsData from '../../data/songs.json';

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  artwork: string;
  url: string;
  duration: number;
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  artwork: string;
  songs: string[];
  releaseYear?: string;
}

export interface Playlist {
  id: string;
  title: string;
  description?: string;
  artwork: string;
  songs: string[];
  isPublic?: boolean;
  createdBy?: string;
}

export interface Artist {
  id: string;
  name: string;
  avatar: string;
  genres?: string[];
}

class DataService {
  // Cache for data
  private songsCache: Track[] = [];
  private albumsCache: Album[] = [];
  private playlistsCache: Playlist[] = [];
  private lastFetch: number = 0;
  private CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  // Get all songs
  async getSongs(forceRefresh: boolean = false): Promise<Track[]> {
    try {
      // Return cached data if available and not expired
      if (!forceRefresh && this.songsCache.length > 0 && !this.isCacheExpired()) {
        return this.songsCache;
      }

      // Use local data in development
      if (ENV_CONFIG.USE_LOCAL_DATA) {
        this.songsCache = songsData.songs as Track[];
        this.lastFetch = Date.now();
        return this.songsCache;
      }

      // Fetch from API
      const response = await apiService.get<Track[]>(API_ENDPOINTS.SONGS);
      this.songsCache = response.data;
      this.lastFetch = Date.now();
      return this.songsCache;
    } catch (error) {
      console.error('Error fetching songs:', error);
      // Fallback to local data
      return songsData.songs as Track[];
    }
  }

  // Get song by ID
  async getSongById(id: string): Promise<Track | null> {
    try {
      const songs = await this.getSongs();
      return songs.find((song) => song.id === id) || null;
    } catch (error) {
      console.error('Error fetching song:', error);
      return null;
    }
  }

  // Get all albums
  async getAlbums(forceRefresh: boolean = false): Promise<Album[]> {
    try {
      if (!forceRefresh && this.albumsCache.length > 0 && !this.isCacheExpired()) {
        return this.albumsCache;
      }

      if (ENV_CONFIG.USE_LOCAL_DATA) {
        this.albumsCache = songsData.albums as Album[];
        this.lastFetch = Date.now();
        return this.albumsCache;
      }

      const response = await apiService.get<Album[]>(API_ENDPOINTS.ALBUMS);
      this.albumsCache = response.data;
      this.lastFetch = Date.now();
      return this.albumsCache;
    } catch (error) {
      console.error('Error fetching albums:', error);
      return songsData.albums as Album[];
    }
  }

  // Get album by ID
  async getAlbumById(id: string): Promise<Album | null> {
    try {
      const albums = await this.getAlbums();
      return albums.find((album) => album.id === id) || null;
    } catch (error) {
      console.error('Error fetching album:', error);
      return null;
    }
  }

  // Get album songs
  async getAlbumSongs(albumId: string): Promise<Track[]> {
    try {
      const album = await this.getAlbumById(albumId);
      if (!album) return [];

      const songs = await this.getSongs();
      return songs.filter((song) => album.songs.includes(song.id));
    } catch (error) {
      console.error('Error fetching album songs:', error);
      return [];
    }
  }

  // Get playlists
  async getPlaylists(forceRefresh: boolean = false): Promise<Playlist[]> {
    try {
      if (!forceRefresh && this.playlistsCache.length > 0 && !this.isCacheExpired()) {
        return this.playlistsCache;
      }

      if (ENV_CONFIG.USE_LOCAL_DATA) {
        // Return mock playlists for local development
        this.playlistsCache = this.getMockPlaylists();
        this.lastFetch = Date.now();
        return this.playlistsCache;
      }

      const response = await apiService.get<Playlist[]>(API_ENDPOINTS.PLAYLISTS);
      this.playlistsCache = response.data;
      this.lastFetch = Date.now();
      return this.playlistsCache;
    } catch (error) {
      console.error('Error fetching playlists:', error);
      return this.getMockPlaylists();
    }
  }

  // Get playlist by ID
  async getPlaylistById(id: string): Promise<Playlist | null> {
    try {
      const playlists = await this.getPlaylists();
      return playlists.find((playlist) => playlist.id === id) || null;
    } catch (error) {
      console.error('Error fetching playlist:', error);
      return null;
    }
  }

  // Get playlist songs
  async getPlaylistSongs(playlistId: string): Promise<Track[]> {
    try {
      const playlist = await this.getPlaylistById(playlistId);
      if (!playlist) return [];

      const songs = await this.getSongs();
      return songs.filter((song) => playlist.songs.includes(song.id));
    } catch (error) {
      console.error('Error fetching playlist songs:', error);
      return [];
    }
  }

  // Search
  async search(query: string): Promise<{
    songs: Track[];
    albums: Album[];
    playlists: Playlist[];
  }> {
    try {
      if (ENV_CONFIG.USE_LOCAL_DATA) {
        return this.localSearch(query);
      }

      const response = await apiService.get(API_ENDPOINTS.SEARCH, {
        params: { q: query },
      });
      return response.data;
    } catch (error) {
      console.error('Error searching:', error);
      return this.localSearch(query);
    }
  }

  // Local search implementation
  private async localSearch(query: string): Promise<{
    songs: Track[];
    albums: Album[];
    playlists: Playlist[];
  }> {
    const lowerQuery = query.toLowerCase();
    
    const songs = await this.getSongs();
    const albums = await this.getAlbums();
    const playlists = await this.getPlaylists();

    return {
      songs: songs.filter(
        (song) =>
          song.title.toLowerCase().includes(lowerQuery) ||
          song.artist.toLowerCase().includes(lowerQuery) ||
          song.album.toLowerCase().includes(lowerQuery)
      ),
      albums: albums.filter(
        (album) =>
          album.title.toLowerCase().includes(lowerQuery) ||
          album.artist.toLowerCase().includes(lowerQuery)
      ),
      playlists: playlists.filter((playlist) =>
        playlist.title.toLowerCase().includes(lowerQuery)
      ),
    };
  }

  // User favorites
  async getFavorites(): Promise<Track[]> {
    try {
      if (ENV_CONFIG.USE_LOCAL_DATA) {
        // Return empty for now, will be managed by audioPlayer store
        return [];
      }

      const response = await apiService.get<string[]>(API_ENDPOINTS.FAVORITES);
      const favoriteIds = response.data;
      const songs = await this.getSongs();
      return songs.filter((song) => favoriteIds.includes(song.id));
    } catch (error) {
      console.error('Error fetching favorites:', error);
      return [];
    }
  }

  // Add to favorites
  async addToFavorites(songId: string): Promise<void> {
    try {
      if (ENV_CONFIG.USE_LOCAL_DATA) {
        return; // Managed locally
      }

      await apiService.post(API_ENDPOINTS.FAVORITES, { songId });
    } catch (error) {
      console.error('Error adding to favorites:', error);
      throw error;
    }
  }

  // Remove from favorites
  async removeFromFavorites(songId: string): Promise<void> {
    try {
      if (ENV_CONFIG.USE_LOCAL_DATA) {
        return; // Managed locally
      }

      await apiService.delete(`${API_ENDPOINTS.FAVORITES}/${songId}`);
    } catch (error) {
      console.error('Error removing from favorites:', error);
      throw error;
    }
  }

  // Clear cache
  clearCache() {
    this.songsCache = [];
    this.albumsCache = [];
    this.playlistsCache = [];
    this.lastFetch = 0;
  }

  // Check if cache expired
  private isCacheExpired(): boolean {
    return Date.now() - this.lastFetch > this.CACHE_DURATION;
  }

  // Mock playlists for local development
  private getMockPlaylists(): Playlist[] {
    return [
      {
        id: 'pl-1',
        title: 'Top Hits 2024',
        description: 'The biggest hits of the year',
        artwork: 'https://picsum.photos/300/300?random=1',
        songs: songsData.songs.slice(0, 10).map((s: any) => s.id),
        isPublic: true,
      },
      {
        id: 'pl-2',
        title: 'Chill Vibes',
        description: 'Relaxing music for any mood',
        artwork: 'https://picsum.photos/300/300?random=2',
        songs: songsData.songs.slice(10, 20).map((s: any) => s.id),
        isPublic: true,
      },
      {
        id: 'pl-3',
        title: 'Workout Mix',
        description: 'Pump up your workout',
        artwork: 'https://picsum.photos/300/300?random=3',
        songs: songsData.songs.slice(20, 30).map((s: any) => s.id),
        isPublic: true,
      },
    ];
  }
}

export default new DataService();
