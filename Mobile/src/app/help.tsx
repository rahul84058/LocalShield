import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/ThemeContext';
import { Feather } from '@expo/vector-icons';

export default function HelpScreen() {
  const { theme } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Feather name="help-circle" size={48} color={theme.primary} style={{ marginBottom: 16 }} />
          <Text style={[styles.title, { color: theme.text }]}>Help & Support</Text>
        </View>

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.heading, { color: theme.text }]}>How do I trigger an SOS?</Text>
          <Text style={[styles.paragraph, { color: theme.textSecondary }]}>
            Go to the Alerts tab and tap the big SOS button. This instantly broadcasts your coordinates to verified authorities inside your neighborhood. You will see their ETA in real-time.
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.heading, { color: theme.text }]}>How do I join a new neighborhood?</Text>
          <Text style={[styles.paragraph, { color: theme.textSecondary }]}>
            Your neighborhood is automatically assigned based on your GPS registration. If you move, you will need to re-verify your identity with your new local precinct.
          </Text>
        </View>

        <TouchableOpacity style={[styles.contactBtn, { backgroundColor: theme.primary }]}>
          <Feather name="mail" size={20} color="#fff" />
          <Text style={styles.contactBtnText}>Contact Support</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    fontFamily: 'serif',
  },
  card: {
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  heading: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 24,
  },
  contactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
  },
  contactBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 8,
  }
});
