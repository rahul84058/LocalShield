import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/context/ThemeContext';
import { Feather } from '@expo/vector-icons';

export default function PrivacyScreen() {
  const { theme } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Feather name="shield" size={48} color={theme.primary} style={{ marginBottom: 16 }} />
          <Text style={[styles.title, { color: theme.text }]}>Privacy Commitment</Text>
        </View>

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.heading, { color: theme.text }]}>Hyper-Local Anonymity</Text>
          <Text style={[styles.paragraph, { color: theme.textSecondary }]}>
            Your exact coordinates are never shared with other residents. Only Verified Local Authorities can see your precise location during an active SOS emergency trigger.
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.heading, { color: theme.text }]}>Data Retention</Text>
          <Text style={[styles.paragraph, { color: theme.textSecondary }]}>
            Emergency SOS logs are archived securely for audit purposes. General neighborhood posts can be deleted by the author at any time, which completely purges them from our servers.
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.heading, { color: theme.text }]}>Geofence Security</Text>
          <Text style={[styles.paragraph, { color: theme.textSecondary }]}>
            Your access is strictly limited to your verified neighborhood boundary. Moving to a new neighborhood requires re-verification with local authorities to prevent malicious actors from spoofing their location.
          </Text>
        </View>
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
  }
});
