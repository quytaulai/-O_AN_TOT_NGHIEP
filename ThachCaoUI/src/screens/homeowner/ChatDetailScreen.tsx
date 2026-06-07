import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

const MOCK_MSGS = [
  { id: '1', senderId: 'them', text: 'Chào bạn, tôi vừa nhận được yêu cầu công việc của bạn!', time: '08:00' },
  { id: '2', senderId: 'me', text: 'Chào thợ, bạn có thể bắt đầu vào ngày mai không?', time: '08:05' },
  { id: '3', senderId: 'them', text: 'Được ạ, tôi sẽ đến lúc 8 giờ sáng. Bạn cần chuẩn bị gì không?', time: '08:07' },
  { id: '4', senderId: 'me', text: 'Không cần, tôi đã dọn dẹp sẵn rồi. Cảm ơn bạn nhé!', time: '08:10' },
  { id: '5', senderId: 'them', text: 'Vâng, tôi sẽ mang đủ dụng cụ và vật liệu. Hẹn gặp ngày mai!', time: '08:12' },
  { id: '6', senderId: 'them', text: 'Tôi sẽ bắt đầu ngày mai sáng sớm', time: '14:32' },
];

export default function ChatDetailScreen() {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const partnerName = route.params?.name ?? 'Nguyễn Văn Thợ';
  const [msgs, setMsgs] = useState(MOCK_MSGS);
  const [input, setInput] = useState('');
  const listRef = useRef<FlatList>(null);

  const send = () => {
    if (!input.trim()) return;
    setMsgs(m => [...m, { id: Date.now().toString(), senderId: 'me', text: input, time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) }]);
    setInput('');
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <View style={styles.container}>
        <FlatList
          ref={listRef}
          data={msgs}
          keyExtractor={m => m.id}
          contentContainerStyle={{ padding: 16 }}
          onContentSizeChange={() => listRef.current?.scrollToEnd()}
          renderItem={({ item }) => (
            <View style={[styles.msgWrap, item.senderId === 'me' && styles.msgWrapRight]}>
              <View style={[styles.bubble, item.senderId === 'me' ? styles.myBubble : styles.theirBubble]}>
                <Text style={[styles.bubbleTxt, item.senderId === 'me' && { color: '#fff' }]}>{item.text}</Text>
              </View>
              <Text style={styles.time}>{item.time}</Text>
            </View>
          )}
        />

        <View style={styles.inputBar}>
          <TextInput style={styles.input} value={input} onChangeText={setInput} placeholder="Nhập tin nhắn..." placeholderTextColor="#94a3b8" multiline onSubmitEditing={send} />
          <TouchableOpacity style={[styles.sendBtn, !input.trim() && { backgroundColor: '#e2e8f0' }]} onPress={send} disabled={!input.trim()} activeOpacity={0.8}>
            <Text style={styles.sendIcon}>➤</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  msgWrap: { alignItems: 'flex-start', marginBottom: 12 },
  msgWrapRight: { alignItems: 'flex-end' },
  bubble: { maxWidth: '78%', borderRadius: 16, padding: 12 },
  myBubble: { backgroundColor: '#6366f1', borderBottomRightRadius: 4 },
  theirBubble: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e2e8f0', borderBottomLeftRadius: 4, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  bubbleTxt: { fontSize: 14, color: '#1e293b', lineHeight: 20 },
  time: { fontSize: 11, color: '#94a3b8', marginTop: 4 },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', padding: 12, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#e2e8f0', gap: 10 },
  input: { flex: 1, borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, fontSize: 14, maxHeight: 100, backgroundColor: '#f8fafc' },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center' },
  sendIcon: { color: '#fff', fontSize: 16 },
});
