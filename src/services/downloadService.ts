import RNFS from 'react-native-fs';
import { Track } from '../store/audioPlayer';
import { checkConnectivity, testUrlReachable } from '../utils/network';

const DOWNLOAD_DIR = `${RNFS.DocumentDirectoryPath}/arkAudioDownloads`;
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 2000;

export interface DownloadProgress {
  trackId: string;
  progress: number;
  bytesWritten: number;
  contentLength: number;
}

export interface DownloadedTrack {
  trackId: string;
  localPath: string;
  downloadedAt: number;
  originalUrl: string;
  title: string;
  artist: string;
  artwork: string;
  album: string;
  fileSize: number;
}

export type DownloadError = {
  type: 'NO_NETWORK' | 'URL_UNREACHABLE' | 'DOWNLOAD_FAILED' | 'STORAGE_ERROR';
  message: string;
};

class DownloadService {
  private activeDownloads: Map<string, { jobId: number }> = new Map();
  private downloadedTracks: Map<string, DownloadedTrack> = new Map();
  private initPromise: Promise<void> | null = null;
  private initialized = false;

  constructor() {
    this.initPromise = this.init();
  }

  private async init() {
    try {
      const dirExists = await RNFS.exists(DOWNLOAD_DIR);
      if (!dirExists) {
        await RNFS.mkdir(DOWNLOAD_DIR);
      }
      await this.loadDownloadedTracks();
      this.initialized = true;
    } catch (error) {
      console.error('DownloadService init error:', error);
    }
  }

  private async ensureInitialized() {
    if (!this.initialized && this.initPromise) {
      await this.initPromise;
    }
  }

  private async loadDownloadedTracks() {
    try {
      const metadataPath = `${DOWNLOAD_DIR}/metadata.json`;
      const exists = await RNFS.exists(metadataPath);

      if (exists) {
        const data = await RNFS.readFile(metadataPath, 'utf8');
        const tracks: DownloadedTrack[] = JSON.parse(data);

        for (const track of tracks) {
          const fileExists = await RNFS.exists(track.localPath);
          if (fileExists) {
            this.downloadedTracks.set(track.trackId, track);
          }
        }
        console.log(`Loaded ${this.downloadedTracks.size} downloaded tracks`);
      }
    } catch (error) {
      console.error('Error loading downloaded tracks:', error);
    }
  }

  private async saveMetadata() {
    try {
      const tracks = Array.from(this.downloadedTracks.values());
      const metadataPath = `${DOWNLOAD_DIR}/metadata.json`;
      await RNFS.writeFile(metadataPath, JSON.stringify(tracks), 'utf8');
    } catch (error) {
      console.error('Error saving metadata:', error);
    }
  }

  private getDownloadPath(trackId: string): string {
    return `${DOWNLOAD_DIR}/${trackId}.mp3`;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async downloadTrack(
    track: Track,
    onProgress?: (progress: DownloadProgress) => void
  ): Promise<void> {
    await this.ensureInitialized();

    const { id, url, title, artist } = track;

    if (this.isDownloaded(id)) {
      return;
    }

    if (this.activeDownloads.has(id)) {
      return;
    }

    // Check network before attempting download
    const isOnline = await checkConnectivity();
    if (!isOnline) {
      const err: DownloadError = {
        type: 'NO_NETWORK',
        message: 'No internet connection. Please check your network and try again.',
      };
      throw err;
    }

    // Verify the URL is reachable
    const isReachable = await testUrlReachable(url);
    if (!isReachable) {
      const err: DownloadError = {
        type: 'URL_UNREACHABLE',
        message: `Cannot reach the audio server. The URL may be temporarily unavailable.`,
      };
      throw err;
    }

    const localPath = this.getDownloadPath(id);

    // Retry loop
    let lastError: any = null;
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        console.log(`Downloading "${title}" (attempt ${attempt}/${MAX_RETRIES})`);

        await this.performDownload(id, url, localPath, track, onProgress);

        console.log(`Download complete: ${title}`);
        return;
      } catch (error: any) {
        lastError = error;
        console.error(`Download attempt ${attempt} failed:`, error?.message || error);

        // Clean up partial file
        try {
          if (await RNFS.exists(localPath)) {
            await RNFS.unlink(localPath);
          }
        } catch {}

        this.activeDownloads.delete(id);

        if (attempt < MAX_RETRIES) {
          console.log(`Retrying in ${RETRY_DELAY_MS * attempt}ms...`);
          await this.delay(RETRY_DELAY_MS * attempt);
        }
      }
    }

    const err: DownloadError = {
      type: 'DOWNLOAD_FAILED',
      message: `Failed to download "${title}" after ${MAX_RETRIES} attempts. ${lastError?.message || ''}`,
    };
    throw err;
  }

  private async performDownload(
    id: string,
    url: string,
    localPath: string,
    track: Track,
    onProgress?: (progress: DownloadProgress) => void
  ): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      const downloadResult = RNFS.downloadFile({
        fromUrl: url,
        toFile: localPath,
        background: true,
        discretionary: false,
        cacheable: false,
        connectionTimeout: 15000,
        readTimeout: 30000,
        progressInterval: 300,
        progress: (res) => {
          if (res.contentLength > 0 && onProgress) {
            const progress: DownloadProgress = {
              trackId: id,
              progress: (res.bytesWritten / res.contentLength) * 100,
              bytesWritten: res.bytesWritten,
              contentLength: res.contentLength,
            };
            onProgress(progress);
          }
        },
      });

      this.activeDownloads.set(id, { jobId: downloadResult.jobId });

      downloadResult.promise
        .then(async (result) => {
          this.activeDownloads.delete(id);

          if (result.statusCode >= 200 && result.statusCode < 300) {
            const fileExists = await RNFS.exists(localPath);
            if (!fileExists) {
              reject(new Error('File not found after download'));
              return;
            }

            const stat = await RNFS.stat(localPath);
            if (stat.size < 1000) {
              await RNFS.unlink(localPath);
              reject(new Error('Downloaded file is too small, likely an error page'));
              return;
            }

            const downloadedTrack: DownloadedTrack = {
              trackId: id,
              localPath,
              downloadedAt: Date.now(),
              originalUrl: url,
              title: track.title,
              artist: track.artist,
              artwork: track.artwork,
              album: track.album || '',
              fileSize: stat.size,
            };

            this.downloadedTracks.set(id, downloadedTrack);
            await this.saveMetadata();

            const sizeMB = (stat.size / 1024 / 1024).toFixed(2);
            console.log(`Saved: ${track.title} (${sizeMB} MB)`);

            resolve();
          } else {
            reject(new Error(`HTTP ${result.statusCode}`));
          }
        })
        .catch((error) => {
          this.activeDownloads.delete(id);
          reject(error);
        });
    });
  }

  async cancelDownload(trackId: string): Promise<void> {
    const download = this.activeDownloads.get(trackId);
    if (download) {
      try {
        RNFS.stopDownload(download.jobId);
        const localPath = this.getDownloadPath(trackId);
        if (await RNFS.exists(localPath)) {
          await RNFS.unlink(localPath);
        }
      } catch (error) {
        console.error('Error cancelling download:', error);
      } finally {
        this.activeDownloads.delete(trackId);
      }
    }
  }

  async deleteDownload(trackId: string): Promise<void> {
    await this.ensureInitialized();
    const track = this.downloadedTracks.get(trackId);
    if (track) {
      try {
        if (await RNFS.exists(track.localPath)) {
          await RNFS.unlink(track.localPath);
        }
        this.downloadedTracks.delete(trackId);
        await this.saveMetadata();
      } catch (error) {
        console.error('Error deleting download:', error);
        throw error;
      }
    }
  }

  isDownloaded(trackId: string): boolean {
    return this.downloadedTracks.has(trackId);
  }

  isDownloading(trackId: string): boolean {
    return this.activeDownloads.has(trackId);
  }

  getLocalPath(trackId: string): string | null {
    const track = this.downloadedTracks.get(trackId);
    return track ? track.localPath : null;
  }

  getDownloadedTrack(trackId: string): DownloadedTrack | null {
    return this.downloadedTracks.get(trackId) || null;
  }

  getAllDownloadedTracks(): DownloadedTrack[] {
    return Array.from(this.downloadedTracks.values());
  }

  async getDownloadSize(): Promise<number> {
    let totalSize = 0;
    for (const track of this.downloadedTracks.values()) {
      totalSize += track.fileSize || 0;
    }
    return totalSize;
  }

  async clearAllDownloads(): Promise<void> {
    await this.ensureInitialized();
    for (const track of this.downloadedTracks.values()) {
      try {
        if (await RNFS.exists(track.localPath)) {
          await RNFS.unlink(track.localPath);
        }
      } catch {}
    }
    this.downloadedTracks.clear();
    await this.saveMetadata();
  }

  async verifyDownloads(): Promise<string[]> {
    await this.ensureInitialized();
    const removedIds: string[] = [];
    for (const [id, track] of this.downloadedTracks) {
      const exists = await RNFS.exists(track.localPath);
      if (!exists) {
        this.downloadedTracks.delete(id);
        removedIds.push(id);
      }
    }
    if (removedIds.length > 0) {
      await this.saveMetadata();
    }
    return removedIds;
  }
}

export const downloadService = new DownloadService();
