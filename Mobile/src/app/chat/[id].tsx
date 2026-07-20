import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useLocalSearchParams, useRouter, useNavigation } from 'expo-router';
import api from '@/services/api';
import { getSocket } from '@/services/socket';

export default function ChatScreen() {
  const { id } = useLocalSearchParams();
  const { theme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const navigation = useNavigation();
  
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newMessage, setNewMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  
  const flatListRef = useRef<FlatList>(null);
  const isNeighborhood = id === 'neighborhood';

  useEffect(() => {
    if (isNeighborhood) {
      navigation.setOptions({ title: 'Neighborhood Chat' });
    }
    fetchMessages();
    
    const socket = getSocket();
    if (socket) {
      const eventName = isNeighborhood ? 'chat:new' : 'chat:new_dm';
      socket.on(eventName, (message) => {
        // Only append if it belongs to this DM (or if it's neighborhood)
        if (!isNeighborhood && message.conversation !== id) return;
        
        setMessages(prev => {
          if (prev.some(m => m._id === message._id)) return prev;
          return [...prev, message];
        });
        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
      });
    }

    return () => {
      if (socket) {
        socket.off(isNeighborhood ? 'chat:new' : 'chat:new_dm');
      }
    };
  }, [id]);

  const fetchMessages = async () => {
    try {
      const endpoint = isNeighborhood ? '/chat' : `/chat/conversations/${id}/messages`;
      const { data } = await api.get(endpoint);
      setMessages(data);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: false }), 100);
      
      if (!isNeighborhood && data.length > 0) {
        // Try to set title to the other person's name from the first message
        const otherUserMsg = data.find((m: any) => m.author._id !== user?._id);
        if (otherUserMsg) {
          navigation.setOptions({ title: otherUserMsg.author.name });
        }
      }
    } catch (error) {
      console.error('Error fetching chat history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    setIsSending(true);
    try {
      const tempMessage = {
        _id: Math.random().toString(),
        content: newMessage,
        author: { _id: user?._id, name: user?.name, role: user?.role },
        createdAt: new Date().toISOString(),
        optimistic: true
      };
      setMessages(prev => [...prev, tempMessage]);
      setNewMessage('');
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);

      const payload = isNeighborhood ? { content: tempMessage.content } : { content: tempMessage.content, conversationId: id };
      const { data } = await api.post('/chat', payload);
      setMessages(prev => prev.map(m => m._id === tempMessage._id ? data : m));
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setIsSending(false);
    }
  };

  const renderMessage = ({ item }: { item: any }) => {
    const isMe = item.author?._id === user?._id;
    return (
      <View style={[styles.messageWrapper, isMe ? styles.messageWrapperRight : styles.messageWrapperLeft]}>
        {!isMe && (
          <View style={[styles.avatar, { backgroundColor: theme.primaryLight }]}>
            <Text style={[styles.avatarText, { color: theme.primary }]}>
              {item.author?.name ? item.author.name.charAt(0).toUpperCase() : '?'}
            </Text>
          </View>
        )}
        <View style={styles.messageContent}>
          {!isMe && <Text style={[styles.authorName, { color: theme.textSecondary }]}>{item.author?.name}</Text>}
          <View style={[
            styles.messageBubble, 
            isMe ? [styles.myBubble, { backgroundColor: theme.primary }] : [styles.theirBubble, { backgroundColor: theme.surface, borderColor: theme.border }]
          ]}>
            <Text style={[styles.messageText, isMe ? { color: '#ffffff' } : { color: theme.text }]}>
              {item.content}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView 
      style={[styles.container, { backgroundColor: theme.background }]} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={theme.primary} /></View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={item => item._id}
          renderItem={renderMessage}
          contentContainerStyle={styles.listContent}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          ListEmptyComponent={
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>Start the conversation!</Text>
          }
        />
      )}
      
      <View style={[styles.inputContainer, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
        <TextInput
          style={[styles.input, { color: theme.text, backgroundColor: theme.background, borderColor: theme.border }]}
          placeholder="Type a message..."
          placeholderTextColor={theme.textSecondary}
          value={newMessage}
          onChangeText={setNewMessage}
          multiline
        />
        <TouchableOpacity 
          style={[styles.sendBtn, { backgroundColor: newMessage.trim() ? theme.primary : theme.border }]} 
          onPress={handleSendMessage}
          disabled={!newMessage.trim() || isSending}
        >
          {isSending ? <ActivityIndicator size="small" color="#fff" /> : <Feather name="send" size={16} color="#fff" />}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
    padding: 16,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
  },
  messageWrapper: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-end',
  },
  messageWrapperLeft: {
    justifyContent: 'flex-start',
  },
  messageWrapperRight: {
    justifyContent: 'flex-end',
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  avatarText: {
    fontWeight: 'bold',
    fontSize: 12,
  },
  messageContent: {
    maxWidth: '75%',
  },
  authorName: {
    fontSize: 11,
    marginBottom: 4,
    marginLeft: 4,
  },
  messageBubble: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  myBubble: {
    borderBottomRightRadius: 4,
  },
  theirBubble: {
    borderBottomLeftRadius: 4,
    borderWidth: 1,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    borderTopWidth: 1,
    paddingBottom: Platform.OS === 'ios' ? 24 : 12,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    maxHeight: 100,
    minHeight: 40,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
    marginBottom: 2,
  }
});
