import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, RefreshControl, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { useRouter } from 'expo-router';
import api from '@/services/api';

export default function DirectoryScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [contacts, setContacts] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const categories = ['All', 'Plumber', 'Electrician', 'Cleaner', 'Tutor', 'Landscaping', 'General'];

  const fetchBusinesses = useCallback(async () => {
    try {
      const { data } = await api.get('/businesses');
      setContacts(data);
    } catch (error) {
      console.error('Error fetching businesses:', error);
    }
  }, []);

  useEffect(() => {
    fetchBusinesses();
  }, [fetchBusinesses]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchBusinesses();
    setRefreshing(false);
  }, [fetchBusinesses]);

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'Plumbers': return 'tool';
      case 'Electricians': return 'zap';
      case 'Cleaners': return 'wind';
      case 'Tutors': return 'book-open';
      default: return 'briefcase';
    }
  };

  const handleOpenDM = async (recipientId: string) => {
    try {
      const { data } = await api.post('/chat/conversations', { recipientId });
      router.push(`/chat/${data._id}`);
    } catch (error) {
      console.error('Failed to open DM:', error);
    }
  };

  const renderContact = (contact: any) => (
    <View key={contact._id || Math.random().toString()} style={[styles.card, { backgroundColor: theme.surface, shadowColor: theme.cardShadow, borderColor: theme.border }]}>
      <View style={styles.cardHeader}>
        <View style={styles.titleRow}>
          <View style={[styles.iconContainer, { backgroundColor: theme.primaryLight }]}>
            <Feather name={getCategoryIcon(contact.category)} size={18} color={theme.primary} />
          </View>
          <View>
            <Text style={[styles.contactName, { color: theme.text }]}>{contact.name}</Text>
            <Text style={[styles.contactCategory, { color: theme.textSecondary }]}>{contact.category}</Text>
          </View>
        </View>
        <View style={[styles.ratingBadge, { backgroundColor: theme.background }]}>
          <Feather name="star" size={12} color="#f59e0b" style={{marginRight: 4}} />
          <Text style={[styles.ratingText, { color: theme.textSecondary }]}>{contact.rating || '4.5'}</Text>
        </View>
      </View>
      
      <View style={[styles.actionRow, { borderTopColor: theme.border }]}>
        <Text style={[styles.contactPhone, { color: theme.text }]}>{contact.phone}</Text>
        <View style={styles.actionBtns}>
          <TouchableOpacity 
            style={[styles.actionBtn, { backgroundColor: theme.primaryLight }]}
            onPress={() => {
              if (contact.recommendedBy?._id) {
                handleOpenDM(contact.recommendedBy._id);
              } else {
                Linking.openURL(`sms:${contact.phone}`);
              }
            }}
          >
            <Feather name="message-square" size={16} color={theme.primary} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionBtn, { backgroundColor: theme.primary }]}
            onPress={() => Linking.openURL(`tel:${contact.phone}`)}
          >
            <Feather name="phone" size={16} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const filteredContacts = contacts.filter(c => 
    (activeCategory === 'All' || c.category === activeCategory) &&
    (c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.category.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['left', 'right']}>
      <View style={styles.searchContainer}>
        <Feather name="search" size={20} color={theme.textSecondary} style={styles.searchIcon} />
        <TextInput 
          style={[styles.searchInput, { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border }]} 
          placeholder="Search services..." 
          placeholderTextColor={theme.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.categoryContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {categories.map(cat => (
            <TouchableOpacity 
              key={cat} 
              style={[
                styles.categoryChip, 
                { borderColor: theme.border },
                activeCategory === cat && { backgroundColor: theme.text, borderColor: theme.text }
              ]}
              onPress={() => setActiveCategory(cat)}
            >
              <Text style={[
                styles.categoryText, 
                { color: theme.textSecondary },
                activeCategory === cat && { color: theme.background }
              ]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView 
        contentContainerStyle={styles.listContainer} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />
        }
      >
        {filteredContacts.map(renderContact)}
        {filteredContacts.length === 0 && (
          <Text style={{ textAlign: 'center', color: theme.textSecondary, marginTop: 40 }}>No businesses found.</Text>
        )}
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
    position: 'relative',
  },
  searchIcon: {
    position: 'absolute',
    left: 35,
    top: 22,
    zIndex: 1,
  },
  searchInput: {
    height: 44,
    borderRadius: 22,
    paddingLeft: 40,
    paddingRight: 16,
    borderWidth: 1,
    fontSize: 15,
  },
  categoryContainer: {
    paddingLeft: 20,
    marginBottom: 15,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
  },
  categoryText: {
    fontWeight: '600',
    fontSize: 13,
  },
  listContainer: {
    paddingHorizontal: 20,
  },
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  contactName: {
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'serif',
    marginBottom: 2,
  },
  contactCategory: {
    fontSize: 12,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 12,
  },
  contactPhone: {
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  actionBtns: {
    flexDirection: 'row',
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  }
});
