import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PremiumScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const features = [
    { icon: 'music-note', title: 'Ad-free music listening' },
    { icon: 'download', title: 'Download to listen offline' },
    { icon: 'high-quality', title: 'High quality audio' },
    { icon: 'skip-next', title: 'Unlimited skips' },
    { icon: 'devices', title: 'Listen on any device' },
    { icon: 'playlist-play', title: 'Unlimited playlists' },
  ];

  const plans = [
    {
      id: 'free',
      name: 'Free',
      price: '₹0',
      period: 'forever',
      features: ['With ads', 'Basic quality', 'Limited skips'],
      buttonText: 'Current Plan',
      buttonColor: '#404040',
    },
    {
      id: 'premium',
      name: 'Premium',
      price: '₹119',
      period: '/month',
      features: ['Ad-free', 'High quality', 'Unlimited skips', 'Offline downloads'],
      buttonText: 'Get Premium',
      buttonColor: '#1480d9',
      popular: true,
    },
    {
      id: 'family',
      name: 'Family',
      price: '₹179',
      period: '/month',
      features: ['Up to 6 accounts', 'All Premium features', 'Family mix playlist'],
      buttonText: 'Get Family',
      buttonColor: '#1480d9',
    },
  ];

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialIcons name="arrow-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Premium Plans</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View style={styles.hero}>
          <MaterialIcons name="stars" size={64} color="#1480d9" />
          <Text style={styles.heroTitle}>Unlock Premium Features</Text>
          <Text style={styles.heroSubtitle}>
            Get the best music experience with ad-free listening and offline downloads
          </Text>
        </View>

        {/* Features */}
        <View style={styles.featuresSection}>
          <Text style={styles.sectionTitle}>Why Premium?</Text>
          {features.map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <View style={styles.featureIcon}>
                <MaterialIcons name={feature.icon} size={24} color="#1480d9" />
              </View>
              <Text style={styles.featureText}>{feature.title}</Text>
            </View>
          ))}
        </View>

        {/* Plans */}
        <View style={styles.plansSection}>
          <Text style={styles.sectionTitle}>Choose Your Plan</Text>
          {plans.map((plan) => (
            <View key={plan.id} style={styles.planCard}>
              {plan.popular && (
                <View style={styles.popularBadge}>
                  <Text style={styles.popularText}>MOST POPULAR</Text>
                </View>
              )}
              <Text style={styles.planName}>{plan.name}</Text>
              <View style={styles.priceRow}>
                <Text style={styles.planPrice}>{plan.price}</Text>
                <Text style={styles.planPeriod}>{plan.period}</Text>
              </View>
              <View style={styles.divider} />
              {plan.features.map((feature, index) => (
                <View key={index} style={styles.planFeature}>
                  <MaterialIcons name="check-circle" size={20} color="#1480d9" />
                  <Text style={styles.planFeatureText}>{feature}</Text>
                </View>
              ))}
              <TouchableOpacity
                style={[styles.planButton, { backgroundColor: plan.buttonColor }]}
                onPress={() => {}}
              >
                <Text style={styles.planButtonText}>{plan.buttonText}</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Terms */}
        <View style={styles.termsSection}>
          <Text style={styles.termsText}>
            Terms and conditions apply. Cancel anytime.
          </Text>
        </View>

        <View style={{ height: 50 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  hero: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  heroTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '700',
    marginTop: 20,
    textAlign: 'center',
  },
  heroSubtitle: {
    color: '#b3b3b3',
    fontSize: 16,
    marginTop: 10,
    textAlign: 'center',
    lineHeight: 24,
  },
  featuresSection: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 20,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  featureIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#282828',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  featureText: {
    color: '#fff',
    fontSize: 16,
    flex: 1,
  },
  plansSection: {
    paddingHorizontal: 20,
    marginTop: 40,
  },
  planCard: {
    backgroundColor: '#282828',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    position: 'relative',
  },
  popularBadge: {
    position: 'absolute',
    top: -10,
    right: 20,
    backgroundColor: '#1480d9',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  popularText: {
    color: '#000',
    fontSize: 11,
    fontWeight: '700',
  },
  planName: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 10,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 20,
  },
  planPrice: {
    color: '#fff',
    fontSize: 36,
    fontWeight: '700',
  },
  planPeriod: {
    color: '#b3b3b3',
    fontSize: 16,
    marginLeft: 5,
  },
  divider: {
    height: 1,
    backgroundColor: '#404040',
    marginBottom: 15,
  },
  planFeature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  planFeatureText: {
    color: '#fff',
    fontSize: 14,
    marginLeft: 10,
  },
  planButton: {
    paddingVertical: 14,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 10,
  },
  planButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  termsSection: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  termsText: {
    color: '#b3b3b3',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default PremiumScreen;
