import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import React from 'react';
import { globalStyles } from '../styles/globalStyles';
import { icons } from '../utils/constants';
import { useNavigation } from '@react-navigation/native';

const Header = ({ showBackButton = false, title = '' }) => {
  const navigation = useNavigation<any>();
  return (
    <View style={globalStyles.headerContainer}>
      <View style={globalStyles.headerRow}>
        {showBackButton && (
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <icons.Icon name="chevron-back-outline" style={styles.icon} />
          </TouchableOpacity>
        )}
        <Text style={globalStyles.logoText}>{title}</Text>
        <TouchableOpacity>
          <icons.Icon name="person-circle-sharp" style={styles.icon} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Header;

const styles = StyleSheet.create({
  icon: { color: '#fff', fontSize: 30 },
});
