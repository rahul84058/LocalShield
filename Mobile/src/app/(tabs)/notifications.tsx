import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'expo-router';
import api from '@/services/api';
import { useFocusEffect } from 'expo-router';

export default function InboxScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchConversations = async () => {
    try {
      const { data } = await api.get('/chat/conversations');
      setConversations(data);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchConversations();
    }, [])
  );

  const renderConversation = ({ item }: { item: any }) => {
    // Find the other participant
    const otherUser = item.participants.find((p: any) => p._id !== user?._id);
    const lastMsg = item.lastMessage?.content || 'Started a conversation';
    
    return (
      <TouchableOpacity 
        style={[styles.chatCard, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}
        onPress={() => router.push(`/chat/${item._id}`)}
      >
        <View style={[styles.avatar, { backgroundColor: theme.primaryLight }]}>
          <Text style={[styles.avatarText, { color: theme.primary }]}>
            {otherUser?.name ? otherUser.name.charAt(0).toUpperCase() : '?'}
          </Text>
        </View>
        <View style={styles.chatContent}>
          <View style={styles.titleRow}>
            <Text style={[styles.chatTitle, { color: theme.text }]}>{otherUser?.name || 'Unknown User'}</Text>
          </View>
          <Text style={[styles.lastMessage, { color: theme.textSecondary }]} numberOfLines={1}>
            {lastMsg}
          </Text>
        </View>
        <Feather name="chevron-right" size={20} color={theme.textSecondary} />
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['left', 'right', 'top']}>
      
      {/* Neighborhood Chat Card */}
      <TouchableOpacity 
        style={[styles.chatCard, styles.neighborhoodCard, { backgroundColor: theme.primaryLight, borderBottomColor: theme.border }]}
        onPress={() => router.push('/chat/neighborhood')}
      >
        <View style={[styles.avatar, { backgroundColor: theme.primary }]}>
          <Feather name="users" size={16} color="#fff" />
        </View>
        <View style={styles.chatContent}>
          <View style={styles.titleRow}>
            <Text style={[styles.chatTitle, { color: theme.primary }]}>Neighborhood Chat Room</Text>
          </View>
          <Text style={[styles.lastMessage, { color: theme.textSecondary }]} numberOfLines={1}>
            Chat with everyone in your area
          </Text>
        </View>
        <Feather name="chevron-right" size={20} color={theme.primary} />
      </TouchableOpacity>

      <View style={[styles.divider, { backgroundColor: theme.border }]} />

      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Direct Messages</Text>

      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={theme.primary} /></View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={item => item._id}
          renderItem={renderConversation}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Feather name="message-square" size={48} color={theme.textSecondary} style={{ marginBottom: 16 }} />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No direct messages yet.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center'
  },
  listContent: {
    paddingBottom: 20,
  },
  chatCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  neighborhoodCard: {
    marginTop: 10,
    marginBottom: 10,
    marginHorizontal: 16,
    borderRadius: 12,
    borderBottomWidth: 0,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontWeight: 'bold',
    fontSize: 18,
  },
  chatContent: {
    flex: 1,
    marginRight: 12,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  chatTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  lastMessage: {
    fontSize: 14,
  },
  divider: {
    height: 1,
    marginHorizontal: 16,
    marginVertical: 8,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    paddingHorizontal: 16,
    marginBottom: 8,
    marginTop: 8,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
  },
  emptyText: {
    fontSize: 15,
  }
});
