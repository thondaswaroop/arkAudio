import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { globalStyles } from '../../styles/globalStyles';

interface SettingItemProps {
  icon: string;
  iconType?: 'material' | 'ionicon';
  title: string;
  subtitle?: string;
  onPress?: () => void;
  rightComponent?: React.ReactNode;
  value?: string;
}

const SettingItem: React.FC<SettingItemProps> = ({
  icon,
  iconType = 'material',
  title,
  subtitle,
  onPress,
  rightComponent,
  value,
}) => {
  const IconComponent = iconType === 'ionicon' ? Ionicons : MaterialIcons;

  return (
    <TouchableOpacity style={styles.settingItem} onPress={onPress} disabled={!onPress && !rightComponent}>
      <View style={styles.settingIconContainer}>
        <IconComponent name={icon} size={22} color="#1480d9" />
      </View>
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>
      {rightComponent}
      {value && !rightComponent && (
        <Text style={styles.settingValue}>{value}</Text>
      )}
      {onPress && !rightComponent && !value && (
        <MaterialIcons name="chevron-right" size={24} color="#666" />
      )}
    </TouchableOpacity>
  );
};

const SettingsScreen = () => {
  const navigation = useNavigation<any>();
  
  const [autoPlay, setAutoPlay] = useState(true);
  const [downloadOnWifi, setDownloadOnWifi] = useState(true);
  const [streamOnWifi, setStreamOnWifi] = useState(false);
  const [gaplessPlayback, setGaplessPlayback] = useState(true);
  const [audioQuality, setAudioQuality] = useState('High');
  const [downloadQuality, setDownloadQuality] = useState('Very High');

  const showQualityPicker = (type: 'streaming' | 'download') => {
    const options = ['Automatic', 'Low', 'Normal', 'High', 'Very High'];
    Alert.alert(
      type === 'streaming' ? 'Streaming Quality' : 'Download Quality',
      'Select audio quality',
      [
        ...options.map(option => ({
          text: option,
          onPress: () => {
            if (type === 'streaming') {
              setAudioQuality(option);
            } else {
              setDownloadQuality(option);
            }
          },
        })),
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleClearCache = () => {
    Alert.alert(
      'Clear Cache',
      'This will clear all cached data including temporary files. Your downloads will not be affected.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Cache Cleared', 'All cached data has been cleared.');
          },
        },
      ]
    );
  };

  const handleDeleteDownloads = () => {
    Alert.alert(
      'Delete All Downloads',
      'This will permanently delete all downloaded songs. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Downloads Deleted', 'All downloads have been removed.');
          },
        },
      ]
    );
  };

  return (
    <View style={globalStyles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Audio Quality */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Audio Quality</Text>
          <SettingItem
            icon="music-note"
            title="Streaming Quality"
            subtitle="Higher quality uses more data"
            value={audioQuality}
            onPress={() => showQualityPicker('streaming')}
          />
          <SettingItem
            icon="download"
            title="Download Quality"
            subtitle="Higher quality uses more storage"
            value={downloadQuality}
            onPress={() => showQualityPicker('download')}
          />
        </View>

        {/* Playback */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Playback</Text>
          <SettingItem
            icon="play-circle-outline"
            title="Autoplay"
            subtitle="Keep playing similar songs when your music ends"
            rightComponent={
              <Switch
                value={autoPlay}
                onValueChange={setAutoPlay}
                trackColor={{ false: '#333', true: '#1480d9' }}
                thumbColor="#fff"
              />
            }
          />
          <SettingItem
            icon="graphic-eq"
            title="Gapless Playback"
            subtitle="Allow playback to continue without gaps"
            rightComponent={
              <Switch
                value={gaplessPlayback}
                onValueChange={setGaplessPlayback}
                trackColor={{ false: '#333', true: '#1480d9' }}
                thumbColor="#fff"
              />
            }
          />
        </View>

        {/* Data Saver */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Saver</Text>
          <SettingItem
            icon="wifi"
            title="Download Using WiFi Only"
            subtitle="Save mobile data"
            rightComponent={
              <Switch
                value={downloadOnWifi}
                onValueChange={setDownloadOnWifi}
                trackColor={{ false: '#333', true: '#1480d9' }}
                thumbColor="#fff"
              />
            }
          />
          <SettingItem
            icon="signal-cellular-alt"
            title="Stream Using WiFi Only"
            subtitle="Only stream music when connected to WiFi"
            rightComponent={
              <Switch
                value={streamOnWifi}
                onValueChange={setStreamOnWifi}
                trackColor={{ false: '#333', true: '#1480d9' }}
                thumbColor="#fff"
              />
            }
          />
        </View>

        {/* Storage */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Storage</Text>
          <SettingItem
            icon="folder"
            title="Storage Used"
            value="256 MB"
          />
          <SettingItem
            icon="cleaning-services"
            title="Clear Cache"
            subtitle="Free up space by clearing cached data"
            onPress={handleClearCache}
          />
          <SettingItem
            icon="delete-forever"
            title="Delete All Downloads"
            subtitle="Remove all downloaded music"
            onPress={handleDeleteDownloads}
          />
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <SettingItem
            icon="info-outline"
            title="App Version"
            value="1.0.0"
          />
          <SettingItem
            icon="code"
            title="Build Number"
            value="100"
          />
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: '#1F1B24',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  section: {
    marginTop: 20,
    marginHorizontal: 20,
    backgroundColor: '#1e1e1e',
    borderRadius: 12,
    overflow: 'hidden',
  },
  sectionTitle: {
    color: '#888',
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 15,
    paddingTop: 15,
    paddingBottom: 5,
    textTransform: 'uppercase',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
  },
  settingIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(20, 128, 217, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    color: '#fff',
    fontSize: 16,
  },
  settingSubtitle: {
    color: '#888',
    fontSize: 12,
    marginTop: 2,
  },
  settingValue: {
    color: '#1480d9',
    fontSize: 14,
    fontWeight: '500',
  },
});

export default SettingsScreen;
