// src/store/audioPlayer.ts
import { create } from 'zustand';
import { AudioPro, AudioProContentType } from 'react-native-audio-pro';
import { downloadService } from '../services/downloadService';

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  url: string;
  artwork: string;
}

export type RepeatMode = 'off' | 'all' | 'one';

interface DownloadState {
  trackId: string;
  progress: number;
  isDownloading: boolean;
}

interface RecentlyPlayedTrack extends Track {
  playedAt: string;
}

interface AudioPlayerState {
  // Playback state
  currentTrack: Track | null;
  queue: Track[];
  originalQueue: Track[]; // For shuffle
  currentIndex: number;
  isPlaying: boolean;
  position: number;
  duration: number;
  isLoading: boolean;
  
  // Player features
  isShuffled: boolean;
  repeatMode: RepeatMode;
  volume: number;
  
  // User data
  favorites: Set<string>; // Track IDs
  downloads: Set<string>; // Track IDs
  downloadProgress: Map<string, number>; // Track ID -> progress %
  downloadingTracks: Map<string, Track>; // Track ID -> Track info for active downloads
  recentlyPlayed: RecentlyPlayedTrack[]; // Recently played tracks

  // Actions
  loadAndPlay: (tracks: Track[], startIndex?: number) => Promise<void>;
  play: () => Promise<void>;
  pause: () => Promise<void>;
  next: () => Promise<void>;
  previous: () => Promise<void>;
  seek: (seconds: number) => Promise<void>;
  setQueue: (tracks: Track[], startIndex?: number) => void;
  
  // Feature actions
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  setVolume: (volume: number) => void;
  toggleFavorite: (trackId: string) => void;
  toggleDownload: (track: Track) => void;
  isFavorite: (trackId: string) => boolean;
  isDownloaded: (trackId: string) => boolean;
  isDownloading: (trackId: string) => boolean;
  getDownloadProgress: (trackId: string) => number;
  getFavorites: () => Track[];
  getDownloads: () => Track[];
  getDownloadingTracks: () => Track[];
  getRecentlyPlayed: () => RecentlyPlayedTrack[];
  clearRecentlyPlayed: () => void;
  
  // Internal updates
  updateProgress: (position: number, duration: number) => void;
  setIsPlaying: (playing: boolean) => void;
  setDownloadProgress: (trackId: string, progress: number) => void;
}

// Configure AudioPro once
AudioPro.configure({
  contentType: AudioProContentType.MUSIC,
  debug: __DEV__,
  showNextPrevControls: true,
});

// Helper to shuffle array
const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const useAudioPlayer = create<AudioPlayerState>((set, get) => ({
  currentTrack: null,
  queue: [],
  originalQueue: [],
  currentIndex: -1,
  isPlaying: false,
  position: 0,
  duration: 0,
  isLoading: false,
  
  isShuffled: false,
  repeatMode: 'off',
  volume: 1.0,
  
  favorites: new Set<string>(),
  downloads: new Set<string>(),
  downloadProgress: new Map<string, number>(),
  downloadingTracks: new Map<string, Track>(),
  recentlyPlayed: [],

  loadAndPlay: async (tracks: Track[], startIndex = 0) => {
    if (tracks.length === 0) return;

    try {
      const { isShuffled, recentlyPlayed } = get();
      const track = tracks[startIndex];
      console.log('🎵 Loading track:', track.title);
      
      // Add to recently played (max 50 tracks)
      const recentTrack = {
        ...track,
        playedAt: new Date().toISOString(),
      };
      const updatedRecent = [
        recentTrack,
        ...recentlyPlayed.filter(t => t.id !== track.id),
      ].slice(0, 50);
      
      set({ 
        queue: tracks,
        originalQueue: tracks,
        currentIndex: startIndex, 
        currentTrack: track,
        isLoading: true,
        position: 0,
        recentlyPlayed: updatedRecent,
      });
      
      // Apply shuffle if enabled
      if (isShuffled) {
        const currentTrack = tracks[startIndex];
        const shuffled = shuffleArray(tracks);
        const newIndex = shuffled.findIndex(t => t.id === currentTrack.id);
        set({ queue: shuffled, currentIndex: newIndex });
      }

      // Prefer local file for downloaded tracks, fall back to remote URL
      let playUrl = track.url;
      const localPath = downloadService.getLocalPath(track.id);

      if (localPath && downloadService.isDownloaded(track.id)) {
        playUrl = `file://${localPath}`;
        console.log('📱 Playing from local storage');
      } else {
        console.log('🌐 Streaming from:', track.url);
      }

      await AudioPro.play({
        id: track.id,
        url: playUrl,
        title: track.title,
        artist: track.artist || 'Unknown Artist',
        artwork: track.artwork,
      });

      set({ isPlaying: true, isLoading: false });
      console.log('✅ Track playing');
    } catch (error) {
      console.error('❌ Error loading track:', error);
      set({ isLoading: false });
    }
  },

  play: async () => {
    try {
      const { currentTrack, isPlaying, queue, currentIndex, loadAndPlay } = get();
      
      if (isPlaying) return;
      
      if (!currentTrack) {
        console.log('⚠️ No track to play');
        return;
      }

      try {
        await AudioPro.resume();
        set({ isPlaying: true });
      } catch {
        // Resume failed (no track loaded in AudioPro), re-load the current track
        console.log('Resume failed, re-loading track');
        if (queue.length > 0 && currentIndex >= 0) {
          await loadAndPlay(queue, currentIndex);
        }
      }
    } catch (error) {
      console.error('❌ Error playing:', error);
    }
  },

  pause: async () => {
    try {
      await AudioPro.pause();
      set({ isPlaying: false });
      console.log('⏸️ Paused');
    } catch (error) {
      console.error('❌ Error pausing:', error);
    }
  },

  next: async () => {
    const { queue, currentIndex, loadAndPlay, repeatMode } = get();
    if (queue.length === 0) return;

    // If repeat one, replay current
    if (repeatMode === 'one') {
      await get().seek(0);
      await get().play();
      return;
    }

    const nextIndex = (currentIndex + 1) % queue.length;
    
    // If repeat off and at end, stop
    if (repeatMode === 'off' && currentIndex === queue.length - 1) {
      get().pause();
      return;
    }
    
    await loadAndPlay(queue, nextIndex);
  },

  previous: async () => {
    const { queue, currentIndex, loadAndPlay, position } = get();
    if (queue.length === 0) return;

    // If more than 3 seconds, restart current track
    if (position > 3) {
      await get().seek(0);
      return;
    }

    const prevIndex = (currentIndex - 1 + queue.length) % queue.length;
    await loadAndPlay(queue, prevIndex);
  },

  seek: async (seconds: number) => {
    try {
      const ms = Math.floor(seconds * 1000);
      AudioPro.seekTo(ms);
      set({ position: seconds });
      console.log('⏩ Seeked to:', seconds);
    } catch (error) {
      console.error('❌ Error seeking:', error);
    }
  },

  setQueue: (tracks: Track[], startIndex = 0) => {
    set({ queue: tracks, originalQueue: tracks, currentIndex: startIndex });
  },
  
  toggleShuffle: () => {
    const { isShuffled, queue, originalQueue, currentTrack } = get();
    
    if (isShuffled) {
      // Turn off shuffle - restore original queue
      const newIndex = originalQueue.findIndex(t => t.id === currentTrack?.id);
      set({ isShuffled: false, queue: originalQueue, currentIndex: newIndex >= 0 ? newIndex : 0 });
      console.log('🔀 Shuffle OFF');
    } else {
      // Turn on shuffle
      if (currentTrack) {
        const shuffled = shuffleArray(queue);
        const newIndex = shuffled.findIndex(t => t.id === currentTrack.id);
        set({ isShuffled: true, queue: shuffled, currentIndex: newIndex >= 0 ? newIndex : 0 });
        console.log('🔀 Shuffle ON');
      }
    }
  },
  
  toggleRepeat: () => {
    const { repeatMode } = get();
    const modes: RepeatMode[] = ['off', 'all', 'one'];
    const currentIdx = modes.indexOf(repeatMode);
    const nextMode = modes[(currentIdx + 1) % modes.length];
    set({ repeatMode: nextMode });
    console.log('🔁 Repeat:', nextMode);
  },
  
  setVolume: (volume: number) => {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    set({ volume: clampedVolume });
    AudioPro.setVolume(clampedVolume);
    console.log('🔊 Volume:', Math.round(clampedVolume * 100) + '%');
  },
  
  toggleFavorite: (trackId: string) => {
    const { favorites } = get();
    const newFavorites = new Set(favorites);
    
    if (newFavorites.has(trackId)) {
      newFavorites.delete(trackId);
      console.log('💔 Removed from favorites:', trackId);
    } else {
      newFavorites.add(trackId);
      console.log('❤️ Added to favorites:', trackId);
    }
    
    set({ favorites: newFavorites });
  },
  
  toggleDownload: (track: Track) => {
    const { downloads, downloadProgress } = get();
    const isAlreadyDownloaded = downloadService.isDownloaded(track.id);
    const isCurrentlyDownloading = downloadService.isDownloading(track.id);
    
    if (isCurrentlyDownloading) {
      // Cancel ongoing download
      downloadService.cancelDownload(track.id).then(() => {
        const newProgress = new Map(get().downloadProgress);
        newProgress.delete(track.id);
        const newDownloadingTracks = new Map(get().downloadingTracks);
        newDownloadingTracks.delete(track.id);
        set({ downloadProgress: newProgress, downloadingTracks: newDownloadingTracks });
        console.log('🛑 Download cancelled:', track.title);
      });
      return;
    }
    
    if (isAlreadyDownloaded) {
      // Delete downloaded file
      downloadService.deleteDownload(track.id).then(() => {
        const newDownloads = new Set(get().downloads);
        newDownloads.delete(track.id);
        set({ downloads: newDownloads });
        console.log('🗑️ Removed download:', track.title);
      });
    } else {
      // Start download in background (non-blocking)
      console.log('⬇️ Starting download:', track.title);
      
      // Store track info and initialize progress
      const newProgress = new Map(downloadProgress);
      newProgress.set(track.id, 0);
      const newDownloadingTracks = new Map(get().downloadingTracks);
      newDownloadingTracks.set(track.id, track);
      set({ downloadProgress: newProgress, downloadingTracks: newDownloadingTracks });
      
      downloadService.downloadTrack(track, (progress) => {
        const currentProgress = get().downloadProgress.get(track.id) || 0;
        const newProgressValue = Math.round(progress.progress);
        
        if (Math.abs(newProgressValue - currentProgress) >= 1) {
          const newProgress = new Map(get().downloadProgress);
          newProgress.set(track.id, newProgressValue);
          set({ downloadProgress: newProgress });
        }
      }).then(() => {
        const newDownloads = new Set(get().downloads);
        newDownloads.add(track.id);
        const newProgress = new Map(get().downloadProgress);
        newProgress.delete(track.id);
        const newDownloadingTracks = new Map(get().downloadingTracks);
        newDownloadingTracks.delete(track.id);
        set({ downloads: newDownloads, downloadProgress: newProgress, downloadingTracks: newDownloadingTracks });
      }).catch((error: any) => {
        console.error('Download failed:', error?.message || error);
        const newProgress = new Map(get().downloadProgress);
        newProgress.delete(track.id);
        const newDownloadingTracks = new Map(get().downloadingTracks);
        newDownloadingTracks.delete(track.id);
        set({ downloadProgress: newProgress, downloadingTracks: newDownloadingTracks });
      });
    }
  },
  
  isFavorite: (trackId: string) => {
    return get().favorites.has(trackId);
  },
  
  isDownloaded: (trackId: string) => {
    return downloadService.isDownloaded(trackId);
  },
  
  isDownloading: (trackId: string) => {
    return get().downloadProgress.has(trackId);
  },
  
  getDownloadProgress: (trackId: string) => {
    return get().downloadProgress.get(trackId) || 0;
  },
  
  getFavorites: () => {
    const { originalQueue, favorites } = get();
    return originalQueue.filter(track => favorites.has(track.id));
  },
  
  getDownloads: () => {
    // Get all downloaded tracks from downloadService
    const downloadedTracks = downloadService.getAllDownloadedTracks();
    return downloadedTracks.map(dt => ({
      id: dt.trackId,
      title: dt.title,
      artist: dt.artist,
      album: dt.album,
      duration: 0,
      url: dt.originalUrl,
      artwork: dt.artwork,
    }));
  },
  
  getDownloadingTracks: () => {
    const { downloadingTracks } = get();
    return Array.from(downloadingTracks.values());
  },
  
  getRecentlyPlayed: () => {
    return get().recentlyPlayed;
  },
  
  clearRecentlyPlayed: () => {
    set({ recentlyPlayed: [] });
    console.log('🗑️ Cleared recently played');
  },

  updateProgress: (position: number, duration: number) => {
    set({ position, duration });
  },

  setIsPlaying: (playing: boolean) => {
    set({ isPlaying: playing });
  },
  
  setDownloadProgress: (trackId: string, progress: number) => {
    const newProgress = new Map(get().downloadProgress);
    newProgress.set(trackId, progress);
    set({ downloadProgress: newProgress });
  },
}));

// Setup progress polling
let progressInterval: NodeJS.Timeout | null = null;

export const initializeAudioPlayer = () => {
  console.log('🎧 Initializing audio player');

  // Listen to state changes
  AudioPro.addEventListener((event) => {
    const state = useAudioPlayer.getState();
    
    // Handle different event types
    switch (event.type) {
      case 'STATE_CHANGED':
        // Update playing state based on event
        if (event.payload && event.payload.state) {
          const isPlaying = event.payload.state === 'PLAYING';
          state.setIsPlaying(isPlaying);
        }
        break;
      case 'TRACK_ENDED':
        // Auto play next
        state.next();
        break;
    }
  });

  // Poll for progress updates
  if (progressInterval) {
    clearInterval(progressInterval);
  }

  progressInterval = setInterval(() => {
    const { isPlaying } = useAudioPlayer.getState();
    
    if (isPlaying) {
      try {
        const timings = AudioPro.getTimings();
        if (timings && timings.duration > 0) {
          const pos = Math.floor(timings.position / 1000);
          const dur = Math.floor(timings.duration / 1000);
          useAudioPlayer.getState().updateProgress(pos, dur);
        }
      } catch (error) {
        // Ignore
      }
    }
  }, 500);

  console.log('✅ Audio player initialized');
};
