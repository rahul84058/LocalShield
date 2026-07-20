import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useRouter } from 'expo-router';

// Custom Animated Toggle Switch
const CustomToggle = ({ isOn, onToggle, theme }: { isOn: boolean, onToggle: () => void, theme: any }) => {
  const animValue = useRef(new Animated.Value(isOn ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(animValue, {
      toValue: isOn ? 1 : 0,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [isOn]);

  const translateX = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 24] // 50 (width) - 24 (circle) - 2 (margin) = 24
  });

  const backgroundColor = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [theme.border, theme.primary]
  });

  return (
    <TouchableOpacity activeOpacity={0.8} onPress={onToggle}>
      <Animated.View style={[styles.toggleTrack, { backgroundColor }]}>
        <Animated.View style={[styles.toggleThumb, { transform: [{ translateX }] }]} />
      </Animated.View>
    </TouchableOpacity>
  );
};

export default function ProfileScreen() {
  const { user, logout, role } = useAuth();
  const { theme, isDarkMode, toggleTheme } = useTheme();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [pushEnabled, setPushEnabled] = useState(true);
  const [locationEnabled, setLocationEnabled] = useState(true);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      router.replace('/(auth)');
    } catch (error) {
      console.error('Logout error:', error);
      setIsLoggingOut(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['left', 'right']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={[styles.avatarContainer, { backgroundColor: theme.primaryLight, borderColor: theme.primary }]}>
            <Feather name="user" size={40} color={theme.primary} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.name, { color: theme.text }]}>{user?.name || 'Resident'}</Text>
            <View style={[styles.roleBadgeContainer, { backgroundColor: theme.text }]}>
              <Text style={[styles.roleBadge, { color: theme.background }]}>{role.toUpperCase()}</Text>
            </View>
          </View>
        </View>

        {/* Settings Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Preferences</Text>
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <TouchableOpacity 
              style={[styles.settingRow, { backgroundColor: theme.surface }]}
              onPress={toggleTheme}
              activeOpacity={0.7}
            >
              <View style={styles.settingLabelRow}>
                <Feather name={isDarkMode ? 'moon' : 'sun'} size={20} color={theme.textSecondary} />
                <Text style={[styles.settingLabel, { color: theme.text }]}>Appearance: {isDarkMode ? 'Dark' : 'Light'}</Text>
              </View>
              <CustomToggle isOn={isDarkMode} onToggle={toggleTheme} theme={theme} />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.settingRow, { backgroundColor: theme.surface, borderTopColor: theme.border, borderTopWidth: 1 }]}
              onPress={() => setPushEnabled(!pushEnabled)}
              activeOpacity={0.7}
            >
              <View style={styles.settingLabelRow}>
                <Feather name="bell" size={20} color={theme.textSecondary} />
                <Text style={[styles.settingLabel, { color: theme.text }]}>Push Notifications</Text>
              </View>
              <CustomToggle isOn={pushEnabled} onToggle={() => setPushEnabled(!pushEnabled)} theme={theme} />
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.settingRow, { backgroundColor: theme.surface, borderTopColor: theme.border, borderTopWidth: 1 }]}
              onPress={() => setLocationEnabled(!locationEnabled)}
              activeOpacity={0.7}
            >
              <View style={styles.settingLabelRow}>
                <Feather name="map-pin" size={20} color={theme.textSecondary} />
                <Text style={[styles.settingLabel, { color: theme.text }]}>Location Services</Text>
              </View>
              <CustomToggle isOn={locationEnabled} onToggle={() => setLocationEnabled(!locationEnabled)} theme={theme} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Account</Text>
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <TouchableOpacity 
              style={[styles.settingRow, { backgroundColor: theme.surface }]}
              onPress={() => router.push('/privacy')}
            >
              <View style={styles.settingLabelRow}>
                <Feather name="shield" size={20} color={theme.textSecondary} />
                <Text style={[styles.settingLabel, { color: theme.text }]}>Privacy Settings</Text>
              </View>
              <Feather name="chevron-right" size={20} color={theme.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.settingRow, { backgroundColor: theme.surface, borderTopColor: theme.border, borderTopWidth: 1 }]}
              onPress={() => router.push('/help')}
            >
              <View style={styles.settingLabelRow}>
                <Feather name="help-circle" size={20} color={theme.textSecondary} />
                <Text style={[styles.settingLabel, { color: theme.text }]}>Help & Support</Text>
              </View>
              <Feather name="chevron-right" size={20} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Logout */}
        <TouchableOpacity 
          style={[styles.logoutBtn, { backgroundColor: theme.dangerLight, borderColor: theme.dangerLight }, isLoggingOut && styles.logoutBtnDisabled]} 
          onPress={handleLogout}
          disabled={isLoggingOut}
        >
          <Feather name="log-out" size={18} color={theme.danger} />
          <Text style={[styles.logoutText, { color: theme.danger }]}>{isLoggingOut ? 'Logging Out...' : 'Log Out'}</Text>
        </TouchableOpacity>

        <View style={{ height: 80 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
    marginTop: 10,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  profileInfo: {
    marginLeft: 16,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    fontFamily: 'serif',
    marginBottom: 4,
  },
  roleBadgeContainer: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  roleBadge: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  settingLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: 16,
    marginLeft: 12,
    fontWeight: '500',
  },
  toggleTrack: {
    width: 50,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  themeBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  themeBtnText: {
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 16,
  },
  logoutBtnDisabled: {
    opacity: 0.6,
  },
  logoutText: {
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 8,
  },
});
