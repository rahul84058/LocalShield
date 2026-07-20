import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import api from '@/services/api';

export default function FeedScreen() {
  const { role, user } = useAuth();
  const { theme } = useTheme();
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState('All');
  const [posts, setPosts] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  const fetchPosts = useCallback(async () => {
    try {
      const { data } = await api.get('/posts');
      // The backend returns a paginated object: { posts: [...], page, limit, ... }
      setPosts(data.posts || []);
    } catch (error) {
      console.error('Error fetching posts:', error);
      setPosts([]);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchPosts();
    setRefreshing(false);
  }, [fetchPosts]);

  const handleCreatePost = async () => {
    if (!newPostContent.trim()) return;
    
    setIsPosting(true);
    try {
      const payload = {
        title: role === 'Authority' ? 'Safety Alert' : 'Neighborhood Update',
        content: newPostContent,
        category: role === 'Authority' ? 'Safety' : 'General'
      };
      
      await api.post('/posts', payload);
      setNewPostContent('');
      fetchPosts(); // Refresh feed
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to post update.');
      console.error('Post creation error:', error);
    } finally {
      setIsPosting(false);
    }
  };

  const handleLike = async (postId: string, currentReaction: string | null) => {
    try {
      // Optimistic update
      setPosts(prev => prev.map(p => {
        if (p._id === postId) {
          const isLiking = currentReaction !== 'like';
          return {
            ...p,
            userReaction: isLiking ? 'like' : null,
            reactionCounts: {
              ...p.reactionCounts,
              like: (p.reactionCounts?.like || 0) + (isLiking ? 1 : -1)
            }
          };
        }
        return p;
      }));

      if (currentReaction === 'like') {
        await api.delete(`/reactions/${postId}`);
      } else {
        await api.post(`/posts/${postId}/reactions`, { type: 'like' });
      }
    } catch (error) {
      console.error('Like error:', error);
      fetchPosts(); // Revert on failure
    }
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'Safety': return 'shield';
      case 'Lost-Found': return 'github';
      case 'General': return 'message-square';
      default: return 'message-square';
    }
  };

  // Format date helper
  const timeSince = (dateString: string) => {
    if (!dateString) return 'Just now';
    const date = new Date(dateString);
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const renderPost = (post: any) => {
    const isSafety = post.category === 'Safety';
    const authorName = post.author?.name || 'Unknown';
    
    return (
      <View key={post._id} style={[styles.postCard, { backgroundColor: theme.surface, borderColor: theme.border, shadowColor: theme.cardShadow }, isSafety && { backgroundColor: theme.danger, borderColor: theme.danger }]}>
        <View style={styles.postHeader}>
          <View style={styles.postAuthorRow}>
            <View style={[styles.postAvatar, { backgroundColor: theme.background }, isSafety && styles.postAvatarSafety]}>
              <Text style={[styles.postAvatarText, { color: theme.textSecondary }, isSafety && styles.postAvatarTextSafety]}>
                {authorName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View>
              <Text style={[styles.postAuthor, { color: theme.text }, isSafety && styles.postAuthorSafety]}>{authorName}</Text>
              <Text style={[styles.postTime, { color: theme.textSecondary }, isSafety && styles.postTimeSafety]}>{timeSince(post.createdAt)}</Text>
            </View>
          </View>
        </View>
        
        {post.title && <Text style={[styles.postCardTitle, { color: theme.text }, isSafety && styles.postCardContentSafety]}>{post.title}</Text>}
        <Text style={[styles.postCardContent, { color: theme.text }, isSafety && styles.postCardContentSafety]}>{post.content}</Text>

        <View style={[styles.postFooter, { borderTopColor: theme.border }]}>
          <View style={[styles.postCategoryBadge, { backgroundColor: theme.background }, isSafety && styles.postCategoryBadgeSafety]}>
            <Feather name={getCategoryIcon(post.category)} size={12} color={isSafety ? theme.danger : theme.textSecondary} style={{marginRight: 4}} />
            <Text style={[styles.postCategoryBadgeText, { color: theme.textSecondary }, isSafety && { color: theme.danger }]}>
              {post.category}
            </Text>
          </View>
          
          <View style={styles.postActions}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => handleLike(post._id, post.userReaction)}>
              <Feather name="heart" size={16} color={post.userReaction === 'like' ? theme.danger : (isSafety ? 'rgba(255,255,255,0.8)' : theme.textSecondary)} style={post.userReaction === 'like' ? { fill: theme.danger } : {}} />
              <Text style={[styles.actionBtnTextLocal, { color: post.userReaction === 'like' ? theme.danger : (isSafety ? 'rgba(255,255,255,0.8)' : theme.textSecondary) }]}>
                {post.reactionCounts?.like || 0}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={() => router.push(`/comments/${post._id}`)}>
              <Feather name="message-circle" size={16} color={isSafety ? 'rgba(255,255,255,0.8)' : theme.textSecondary} />
              <Text style={[styles.actionBtnTextLocal, { color: isSafety ? 'rgba(255,255,255,0.8)' : theme.textSecondary }]}>
                {post.commentCount || 0}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const filteredPosts = posts.filter(p => activeFilter === 'All' ? true : p.category === activeFilter);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['left', 'right']}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />
        }
      >

        {/* Compose Card */}
        {role === 'Authority' ? (
          <View style={[styles.composeCardAuth, { shadowColor: theme.danger, backgroundColor: theme.danger }]}>
            <View style={styles.composeHeader}>
              <View style={styles.composeAvatarAuth}>
                <Feather name="shield" size={16} color="#ffffff" />
              </View>
              <Text style={styles.composeTitleAuth}>Broadcast Safety Alert</Text>
            </View>
            <TextInput 
              style={styles.composeInputAuth} 
              placeholder="Issue urgent neighborhood broadcast..." 
              placeholderTextColor="rgba(255,255,255,0.6)"
              multiline
              value={newPostContent}
              onChangeText={setNewPostContent}
              editable={!isPosting}
            />
            <View style={styles.composeActionsRow}>
              <TouchableOpacity style={styles.btnSendAlert} onPress={handleCreatePost} disabled={isPosting}>
                <Text style={[styles.btnSendText, { color: theme.danger }]}>{isPosting ? 'Sending...' : 'Trigger Alert'}</Text>
                <Feather name="alert-triangle" size={14} color={theme.danger} style={{marginLeft: 6}} />
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={[styles.composeCard, { backgroundColor: theme.surface, borderColor: theme.border, shadowColor: theme.cardShadow }]}>
            <View style={styles.composeRow}>
              <View style={[styles.composeAvatar, { backgroundColor: theme.primaryLight }]}>
                <Feather name="user" size={18} color={theme.primary} />
              </View>
              <TextInput 
                style={[styles.composeInput, { color: theme.text }]} 
                placeholder="What's happening in your neighborhood?" 
                placeholderTextColor={theme.textSecondary}
                multiline
                value={newPostContent}
                onChangeText={setNewPostContent}
                editable={!isPosting}
              />
            </View>
            <View style={[styles.composeActionsRow, { borderTopColor: theme.border }]}>
              <View style={styles.composeAttachRow}>
                <TouchableOpacity style={[styles.attachBtn, { backgroundColor: theme.primaryLight }]}>
                  <Feather name="image" size={18} color={theme.primary} />
                </TouchableOpacity>
                <TouchableOpacity style={[styles.attachBtn, { backgroundColor: theme.primaryLight }]}>
                  <Feather name="map-pin" size={18} color={theme.primary} />
                </TouchableOpacity>
              </View>
              <TouchableOpacity style={[styles.btnSendPost, { backgroundColor: theme.text }]} onPress={handleCreatePost} disabled={isPosting}>
                <Text style={[styles.btnSendText, { color: theme.background }]}>{isPosting ? 'Posting...' : 'Post'}</Text>
                <Feather name="send" size={14} color={theme.background} style={{marginLeft: 6}} />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
          {['All', 'Safety', 'Lost-Found', 'General'].map(f => (
            <TouchableOpacity 
              key={f} 
              style={[
                styles.filterTab, 
                { borderColor: theme.border },
                activeFilter === f && { backgroundColor: theme.text, borderColor: theme.text }
              ]}
              onPress={() => setActiveFilter(f)}
            >
              <Text style={[
                styles.filterTabText, 
                { color: theme.textSecondary },
                activeFilter === f && { color: theme.background }
              ]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Full Width Feed Grid */}
        <View style={styles.feedList}>
          {filteredPosts.map(renderPost)}
          {filteredPosts.length === 0 && (
            <Text style={{ textAlign: 'center', color: theme.textSecondary, marginTop: 40 }}>No posts found.</Text>
          )}
        </View>

        <View style={{ height: 100 }} />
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
  composeCard: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    elevation: 2,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  composeCardAuth: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    elevation: 6,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  composeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  composeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  composeAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  composeAvatarAuth: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  composeTitleAuth: {
    color: '#ffffff', 
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'serif',
  },
  composeInput: {
    flex: 1,
    fontSize: 15,
    minHeight: 40,
    maxHeight: 100,
    textAlignVertical: 'top',
    paddingTop: 8,
  },
  composeInputAuth: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 12,
    color: '#ffffff',
    fontSize: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    height: 80,
    textAlignVertical: 'top',
  },
  composeActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingTop: 12,
  },
  composeAttachRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  attachBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  btnSendPost: {
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  btnSendAlert: {
    backgroundColor: '#ffffff', 
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
  },
  btnSendText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  filterRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  filterTab: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 20,
    backgroundColor: 'transparent',
    borderWidth: 1,
    marginRight: 10,
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '600',
  },
  feedList: {
    width: '100%',
  },
  postCard: {
    borderRadius: 12, 
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    elevation: 2,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    overflow: 'hidden',
  },
  postHeader: {
    marginBottom: 12,
  },
  postAuthorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  postAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  postAvatarSafety: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  postAvatarText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  postAvatarTextSafety: {
    color: '#ffffff',
  },
  postAuthor: {
    fontWeight: 'bold',
    fontSize: 15,
    fontFamily: 'serif',
  },
  postAuthorSafety: {
    color: '#ffffff',
  },
  postTime: {
    fontSize: 11,
    marginTop: 2,
  },
  postTimeSafety: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  postCardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  postCardContent: {
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 16,
  },
  postCardContentSafety: {
    color: '#ffffff',
    fontWeight: '500',
  },
  postFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingTop: 12,
  },
  postCategoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  postCategoryBadgeSafety: {
    backgroundColor: '#ffffff',
  },
  postCategoryBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  postActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 16,
  },
  actionBtnTextLocal: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
  }
});
