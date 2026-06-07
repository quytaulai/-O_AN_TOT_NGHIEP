import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, SafeAreaView } from 'react-native';
import { Send, ChevronLeft } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { decodeJWT } from '../utils/jwt';
import api from '../services/api';

export default function ChatRoomScreen({ route, navigation }) {
  const { roomId, roomName } = route.params;
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [userId, setUserId] = useState(null);
  const flatListRef = useRef(null);

  useEffect(() => {
    const initUserId = async () => {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        const payload = decodeJWT(token);
        const id = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] || payload.nameid || payload.sub;
        setUserId(id?.toLowerCase());
      }
    };
    initUserId();
  }, []);

  const fetchMessages = async () => {
    try {
      const res = await api.get(`/chat/rooms/${roomId}/messages`);
      // Lật ngược mảng để dùng inverted trong FlatList (giúp cuộn xuống dưới cùng dễ hơn)
      setMessages((res.data || []).reverse());
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000); // Polling 3s
    return () => clearInterval(interval);
  }, [roomId]);

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    
    const content = newMessage;
    setNewMessage(''); // Xóa ngay để có cảm giác phản hồi nhanh
    
    try {
      await api.post(`/chat/rooms/${roomId}/messages`, { content });
      fetchMessages();
    } catch (error) {
      console.error('Lỗi gửi tin nhắn', error);
      setNewMessage(content); // Phục hồi nếu lỗi
    }
  };

  const renderItem = ({ item }) => {
    const isMine = item.senderId.toLowerCase() === userId;
    
    return (
      <View style={[styles.messageWrapper, isMine ? styles.messageMine : styles.messageTheirs]}>
        <View style={[styles.messageBubble, isMine ? styles.bubbleMine : styles.bubbleTheirs]}>
          <Text style={[styles.messageText, isMine ? styles.textMine : styles.textTheirs]}>
            {item.content}
          </Text>
          <Text style={[styles.timeText, isMine ? styles.timeMine : styles.timeTheirs]}>
            {new Date(item.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ChevronLeft color="#0f172a" size={28} />
        </TouchableOpacity>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{roomName.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>{roomName}</Text>
          <Text style={styles.headerStatus}>Đang hoạt động</Text>
        </View>
      </View>

      {/* Chat Area */}
      <KeyboardAvoidingView 
        style={styles.chatArea} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 30}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.messageId}
          renderItem={renderItem}
          inverted // Danh sách bị lật ngược, phần tử đầu (mới nhất) sẽ ở dưới cùng
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
        
        {/* Input Area */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Nhắn tin..."
            placeholderTextColor="#94a3b8"
            value={newMessage}
            onChangeText={setNewMessage}
            multiline
          />
          <TouchableOpacity 
            style={[styles.sendBtn, !newMessage.trim() && styles.sendBtnDisabled]} 
            onPress={handleSendMessage}
            disabled={!newMessage.trim()}
          >
            <Send color={newMessage.trim() ? '#2563eb' : '#cbd5e1'} size={24} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingTop: Platform.OS === 'android' ? 30 : 10 // Thêm paddingTop cho Android để tránh StatusBar nếu cần
  },
  backBtn: {
    padding: 5,
    marginRight: 10
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12
  },
  avatarText: {
    color: '#2563eb',
    fontWeight: 'bold',
    fontSize: 18
  },
  headerInfo: {
    flex: 1
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a'
  },
  headerStatus: {
    fontSize: 12,
    color: '#10b981'
  },
  chatArea: {
    flex: 1,
    backgroundColor: '#f8fafc'
  },
  listContent: {
    padding: 15
  },
  messageWrapper: {
    marginBottom: 10,
    flexDirection: 'row'
  },
  messageMine: {
    justifyContent: 'flex-end'
  },
  messageTheirs: {
    justifyContent: 'flex-start'
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 20
  },
  bubbleMine: {
    backgroundColor: '#2563eb',
    borderBottomRightRadius: 4
  },
  bubbleTheirs: {
    backgroundColor: '#e2e8f0',
    borderBottomLeftRadius: 4
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22
  },
  textMine: {
    color: '#fff'
  },
  textTheirs: {
    color: '#0f172a'
  },
  timeText: {
    fontSize: 11,
    marginTop: 4,
    alignSelf: 'flex-end'
  },
  timeMine: {
    color: 'rgba(255,255,255,0.7)'
  },
  timeTheirs: {
    color: '#64748b'
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#fff',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9'
  },
  input: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingTop: 12,
    paddingBottom: 12,
    maxHeight: 100,
    fontSize: 16,
    color: '#0f172a'
  },
  sendBtn: {
    padding: 10,
    marginLeft: 5
  },
  sendBtnDisabled: {
    opacity: 0.5
  }
});
