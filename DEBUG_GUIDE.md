# Audio Player Debug Guide

## Testing Play/Pause

I've added detailed logging to help debug the play/pause functionality. 

### What Changed:

1. **Enhanced togglePlayPause** with:
   - Logs current state before toggling
   - Checks native audio state
   - Fallback to replay if resume fails
   - Better error handling

2. **Improved Event Listeners** with:
   - Detailed logging for state changes
   - Better progress polling
   - Error tracking

### How to Test:

1. **Reload the app** - In Android emulator/device, press `R` twice quickly or shake the device and select "Reload"

2. **Open React Native Debugger** to see logs:
   ```bash
   # In a new terminal
   npx react-native log-android | grep "🎵\|▶️\|⏸️\|✅\|❌"
   ```

3. **Test sequence**:
   - Play a song from the Recently Played list
   - Check if the play button changes to pause
   - Tap pause - you should see logs showing the state change
   - Tap play again - check if it resumes

### Look for these logs:

- `🎵 Toggle play/pause - current state:` - Shows what the app thinks is the current state
- `🔍 Native audio state:` - Shows what the audio player actually reports
- `⏸️ Pausing audio` - Pause command sent
- `▶️ Resuming/playing audio` - Resume/play command sent
- `✅ Song started playing successfully` - Initial play succeeded
- `❌ Error toggling play/pause:` - Something went wrong

### If Play/Pause Still Doesn't Work:

The issue might be:
1. **State sync problem** - The UI and audio player are out of sync
2. **AudioPro library issue** - The native module might not respond to pause/resume
3. **Missing permissions** - Check AndroidManifest.xml has all required permissions

### Quick Fix to Test:

Open the Metro bundler terminal and press `r` to reload, or in the app menu (shake device), select "Reload".
