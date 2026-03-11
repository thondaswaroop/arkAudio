import { StyleSheet } from 'react-native';

export const globalStyles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#121212' },
    bodyContainer: { flex: 1, backgroundColor: '#000' },
    scrollContainer: { paddingBottom: 100 },
    plainContainer: { flex: 1, backgroundColor: '#121212' },
    paddingB30: { paddingBottom: 30 },

    // Header
    headerContainer: {
        backgroundColor: '#1F1B24', paddingTop: 50, paddingBottom: 20, paddingHorizontal: 20,
        borderBottomLeftRadius: 20, borderBottomRightRadius: 20,
        shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3, shadowRadius: 5, elevation: 5,
    },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    greetingText: { color: '#fff', fontSize: 22, fontWeight: '600', marginTop: 15 },
    logoText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    icon: { color: '#fff', fontSize: 24 },
    avatar: { width: 36, height: 36, borderRadius: 18 },

    playlistCard: { marginRight: 15, width: 120 },
    playlistImageGrid: {
        flexDirection: 'row', flexWrap: 'wrap', width: 120, height: 120,
        borderRadius: 10, overflow: 'hidden', backgroundColor: '#333',
    },
    gridImage: { width: '50%', height: '50%' },

    // Albums & cards
    sectionTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 10, paddingHorizontal: 20 },
    sectionSubtitle: { color: '#888', fontSize: 16, paddingHorizontal: 20, marginBottom: 10 },
    albumCard: { width: 120, marginRight: 15, alignItems: 'center' },
    albumImage: { width: 120, height: 120, borderRadius: 8 },
    albumTitle: { marginTop: 6, fontSize: 14, color: '#fff', textAlign: 'center' },

    // Album & NowPlaying
    albumCover: { width: 250, height: 250, borderRadius: 10, alignSelf: 'center', marginBottom: 20 },
    albumTitleMain: { color: '#fff', fontSize: 24, fontWeight: 'bold', textAlign: 'center' },
    albumDescription: { color: '#aaa', fontSize: 16, textAlign: 'center', marginVertical: 6 },
    albumInfoRow: { alignItems: 'center', marginBottom: 16 },
    albumInfoText: { color: '#ccc', fontSize: 14 },
    actionRow: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', marginTop: -10, marginBottom: 20, gap: 20 },
    playButton: {
        backgroundColor: '#1480d9', width: 60, height: 60, borderRadius: 30,
        alignItems: 'center', justifyContent: 'center', marginHorizontal: 20,
    },
    likeButton: { backgroundColor: '#333', width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
    iconSpacing: { marginLeft: 20 },
    backButton: { position: 'absolute', top: 40, left: 20, zIndex: 10 },
    songRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, paddingHorizontal: 20 },
    songIndex: { color: '#888', fontSize: 16, marginRight: 15, width: 24 },
    songTitle: { color: '#fff', fontSize: 16 },
    songArtist: { color: '#aaa', fontSize: 14 },

    // Now Playing
    nowPlayingContainer: { flex: 1, backgroundColor: '#3e0e07', justifyContent: 'space-between', paddingTop: 20 },
    nowPlayingHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20 },
    nowPlayingAlbumTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    nowPlayingAlbumArt: { width: 300, height: 300, borderRadius: 8, alignSelf: 'center', marginVertical: 30 },
    nowPlayingSongInfo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 10 },
    nowPlayingSongTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
    nowPlayingSongArtist: { color: '#ccc', fontSize: 16, marginTop: 4 },
    progressContainer: { paddingHorizontal: 20, marginTop: 10 },
    slider: { width: '100%', height: 40 },
    progressTimeRow: { flexDirection: 'row', justifyContent: 'space-between' },
    progressTime: { color: '#ccc', fontSize: 12 },
    controlsRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', marginTop: 20, paddingHorizontal: 20 },
    playPauseButton: { backgroundColor: '#fff', width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
    bottomRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 30, marginBottom: 30 },

    // Search
    searchHeader: { color: '#fff', fontSize: 28, fontWeight: 'bold', paddingHorizontal: 20, marginTop: 20 },
    searchBarContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', marginHorizontal: 20, marginVertical: 15, borderRadius: 8, paddingHorizontal: 10 },
    searchInput: { flex: 1, fontSize: 16, color: '#000', paddingVertical: 8 },
    browseAllText: { color: '#fff', fontSize: 18, fontWeight: '600', marginLeft: 20, marginTop: 10, marginBottom: 10 },
    searchScroll: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: 20 },
    searchCategoryBox: { width: '47%', height: 100, borderRadius: 8, marginBottom: 15, justifyContent: 'flex-end', padding: 10 },
    searchCategoryText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },

    // Library
    libraryTabBar: { flexDirection: 'row', paddingHorizontal: 20, marginTop: 10, marginBottom: 10, gap: 12 },
    libraryTab: { paddingVertical: 6, paddingHorizontal: 14, borderRadius: 20, backgroundColor: '#333' },
    libraryTabActive: { backgroundColor: '#1480d9' },
    libraryTabText: { color: '#aaa', fontSize: 14 },
    libraryTabTextActive: { color: '#fff', fontWeight: '600' },
    libraryHeader: { fontSize: 24, fontWeight: 'bold', color: '#fff', paddingHorizontal: 20, marginTop: 15 },
    libraryStatsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginTop: 8 },
    libraryStatsText: { color: '#bbb', fontSize: 13 },
    createPlaylistCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1e1e1e', padding: 15, marginHorizontal: 20, borderRadius: 10, marginTop: 15 },
    libraryCard: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
    libraryCardImage: { width: 60, height: 60, borderRadius: 8, marginRight: 15 },
    libraryCardText: { flex: 1 },
    libraryCardTitle: { color: '#fff', fontSize: 16, fontWeight: '600' },
    libraryCardSubtitle: { color: '#aaa', fontSize: 13 },
    playlistName: { fontSize: 20, fontWeight: '600', color: '#fff', marginTop: 10, marginBottom: 4 },
    playlistBanner: { alignItems: 'center', padding: 20 },
    playlistBannerImage: { width: 180, height: 180, borderRadius: 8, marginBottom: 16 },
    playlistTitle: { color: '#fff', fontSize: 24, fontWeight: 'bold', textAlign: 'center' },
    playlistDescription: { color: '#aaa', fontSize: 14, marginTop: 4, textAlign: 'center', paddingHorizontal: 20 },
    songThumbnail: { width: 50, height: 50, borderRadius: 4 },
    songDuration: { color: '#aaa', fontSize: 12, marginRight: 10 },
});
