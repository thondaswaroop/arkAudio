# ArkAudio - Clean Architecture

## Project Structure

```
arkAudio/
├── src/
│   ├── components/
│   │   ├── Banners.tsx           # Banner carousel component
│   │   ├── Header.tsx             # Reusable header component
│   │   └── Player/
│   │       └── MiniPlayer.tsx     # Bottom mini player (Spotify-style)
│   │
│   ├── data/
│   │   └── songs.json             # Mock data (8 songs, 3 albums, 3 playlists)
│   │
│   ├── screens/
│   │   ├── Home/
│   │   │   └── HomeScreen.tsx     # Main home screen with songs
│   │   ├── Player/
│   │   │   └── NowPlayingScreen.tsx  # Full-screen player
│   │   ├── AlbumScreen.tsx        # Album detail view
│   │   ├── LibraryScreen.tsx      # User library
│   │   ├── PlaylistScreen.tsx   │   │   ├── PlaylistScreen.tsx   │   │   ├── PlaylistScreen.tsx   │   │   ├── PlaylistScreenre/
│   │   └── audioPlayer.ts         # Audio player state (│   │ Audio│   │   └── aud���│   │   └── audioPlayer.ts         # Audio player state (│s
│   │   └── audioPlayer.ts         # Audio player state (│   │   │   └── audioP  │   │   └── audioPlayer.ts         # Audio player state (│   │                      # Main app entry│   │   └── audioPlayer.ts         # Audio player state (│   │   │   └

## Key Features

### Audio Player (`src/store/audioPlayer.ts`)
- ✅ Play/Pause/Next/Previous
- ✅ Seek with timeline slider
- ✅ Real-time progress tracking (500ms pol- ✅ Real-time progress tracking (500ms pol- ✅ Real-time progress io- ✅ Real-time progress tracking (500ms pol- ✅ Real-time prorent track info
- Play/pause & next controls
- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open La- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to o*S- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open La- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open ful- Tap to open fulay- Tap to
3. **Cle3. **Cle3. **Cle3. **Cle3. **Cle3. **Cle3. *at3. **Cle3. **Cle3. **Cle3. **yp3. **Cle3. **Cle3. **Cle3.o extend

## How It Works

1. **App starts** → `initializeAudioPlayer()` sets up listeners
2. **User taps song** → `loadAndPlay(tracks, index)` starts playback
3. **Progress updates** → 500ms polling via `getTimings()`
4. **Controls work** → Direct AudioPro API calls
5. **Mini player shows** → Persistent across all screens
6. **Background audio** → Configured with Android permissions

