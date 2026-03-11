import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  Linking,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { globalStyles } from '../../styles/globalStyles';

const AboutScreen = () => {
  const navigation = useNavigation<any>();

  const handleOpenURL = (url: string) => {
    Linking.openURL(url).catch(() => {});
  };

  const handleRateApp = () => {
    // This would open the app store rating
  };

  const handleShareApp = () => {
    // This would open share dialog
  };

  return (
    <View style={globalStyles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>About</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* App Info */}
        <View style={styles.appInfoSection}>
          <View style={styles.appIconContainer}>
            <MaterialIcons name="music-note" size={50} color="#1480d9" />
          </View>
          <Text style={styles.appName}>Ark Audio</Text>
          <Text style={styles.appVersion}>Version 1.0.0 (Build 100)</Text>
          <Text style={styles.appTagline}>Your music, your way</Text>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.description}>
            Ark Audio is a modern music streaming application designed to deliver
            the best listening experience. Discover new music, create playlists,
            and enjoy your favorite songs anywhere, anytime.
          </Text>
        </View>

        {/* Features */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Features</Text>
          <View style={styles.featureItem}>
            <MaterialIcons name="library-music" size={22} color="#1480d9" />
            <Text style={styles.featureText}>Access millions of songs</Text>
          </View>
          <View style={styles.featureItem}>
            <MaterialIcons name="download" size={22} color="#1480d9" />
            <Text style={styles.featureText}>Download for offline listening</Text>
          </View>
          <View style={styles.featureItem}>
            <MaterialIcons name="high-quality" size={22} color="#1480d9" />
            <Text style={styles.featureText}>High-quality audio streaming</Text>
          </View>
          <View style={styles.featureItem}>
            <MaterialIcons name="playlist-add" size={22} color="#1480d9" />
            <Text style={styles.featureText}>Create unlimited playlists</Text>
          </View>
          <View style={styles.featureItem}>
            <MaterialIcons name="devices" size={22} color="#1480d9" />
            <Text style={styles.featureText}>Sync across all devices</Text>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support Us</Text>
          <TouchableOpacity style={styles.actionItem} onPress={handleRateApp}>
            <MaterialIcons name="star" size={22} color="#FFD700" />
            <Text style={styles.actionText}>Rate App</Text>
            <MaterialIcons name="chevron-right" size={24} color="#666" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionItem} onPress={handleShareApp}>
            <MaterialIcons name="share" size={22} color="#1480d9" />
            <Text style={styles.actionText}>Share with Friends</Text>
            <MaterialIcons name="chevron-right" size={24} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Links */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Legal</Text>
          <TouchableOpacity
            style={styles.linkItem}
            onPress={() => handleOpenURL('https://example.com/privacy')}
          >
            <Text style={styles.linkText}>Privacy Policy</Text>
            <MaterialIcons name="open-in-new" size={18} color="#666" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.linkItem}
            onPress={() => handleOpenURL('https://example.com/terms')}
          >
            <Text style={styles.linkText}>Terms of Service</Text>
            <MaterialIcons name="open-in-new" size={18} color="#666" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.linkItem}
            onPress={() => handleOpenURL('https://example.com/licenses')}
          >
            <Text style={styles.linkText}>Open Source Licenses</Text>
            <MaterialIcons name="open-in-new" size={18} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Social */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Connect With Us</Text>
          <View style={styles.socialRow}>
            <TouchableOpacity
              style={styles.socialButton}
              onPress={() => handleOpenURL('https://twitter.com')}
            >
              <Ionicons name="logo-twitter" size={24} color="#1DA1F2" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.socialButton}
              onPress={() => handleOpenURL('https://instagram.com')}
            >
              <Ionicons name="logo-instagram" size={24} color="#E4405F" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.socialButton}
              onPress={() => handleOpenURL('https://facebook.com')}
            >
              <Ionicons name="logo-facebook" size={24} color="#1877F2" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.socialButton}
              onPress={() => handleOpenURL('https://youtube.com')}
            >
              <Ionicons name="logo-youtube" size={24} color="#FF0000" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Made with ❤️</Text>
          <Text style={styles.copyright}>© 2025 Ark Audio. All rights reserved.</Text>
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
  appInfoSection: {
    alignItems: 'center',
    paddingVertical: 40,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
  },
  appIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 24,
    backgroundColor: '#1e1e1e',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  appName: {
    color: '#fff',
    fontSize: 26,
    fontWeight: 'bold',
  },
  appVersion: {
    color: '#888',
    fontSize: 14,
    marginTop: 5,
  },
  appTagline: {
    color: '#1480d9',
    fontSize: 15,
    marginTop: 8,
    fontStyle: 'italic',
  },
  section: {
    marginHorizontal: 20,
    marginTop: 25,
  },
  sectionTitle: {
    color: '#888',
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 15,
  },
  description: {
    color: '#ccc',
    fontSize: 15,
    lineHeight: 24,
    textAlign: 'center',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  featureText: {
    color: '#fff',
    fontSize: 15,
    marginLeft: 15,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e1e1e',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },
  actionText: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
    marginLeft: 12,
  },
  linkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
  },
  linkText: {
    color: '#fff',
    fontSize: 16,
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
  },
  socialButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#1e1e1e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 30,
    marginTop: 20,
  },
  footerText: {
    color: '#888',
    fontSize: 14,
  },
  copyright: {
    color: '#555',
    fontSize: 12,
    marginTop: 8,
  },
});

export default AboutScreen;
