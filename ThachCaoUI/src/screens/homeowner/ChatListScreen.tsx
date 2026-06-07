import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const ROOMS = [
  { id: 'r1', initials: 'NT', name: 'Nguyễn Văn Thợ', jobTitle: 'Trần thạch cao phòng khách', lastMsg: 'Tôi sẽ bắt đầu ngày mai sáng sớm', time: '14:32', unread: 2, color: '#6366f1' },
  { id: 'r2', initials: 'TM', name: 'Trần Minh Tuấn', jobTitle: 'Vách ngăn phòng ngủ', lastMsg: 'Bạn có thể cho tôi xem ảnh không?', time: '10:15', unread: 0, color: '#10b981' },
  { id: 'r3', initials: 'LB', name: 'Lê Hoàng Bảo', jobTitle: 'Vách kính kết hợp thạch cao', lastMsg: 'Báo giá đã gửi, mời bạn xem thêm', time: 'Hôm qua', unread: 1, color: '#f59e0b' },
];

export default function ChatListScreen() {
  const nav = useNavigation<any>();
  return (
    <View style={styles.container}>
      <FlatList
        data={ROOMS}
        keyExtractor={r => r.id}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyTxt}>💬 Chưa có tin nhắn nào</Text></View>}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.row} onPress={() => nav.navigate('ChatDetail', { roomId: item.id, name: item.name })} activeOpacity={0.85}>
            <View style={[styles.avatar, { backgroundColor: item.color }]}><Text style={styles.avatarTxt}>{item.initials}</Text></View>
            <View style={styles.info}>
              <View style={styles.topRow}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.time}>{item.time}</Text>
              </View>
              <Text style={styles.jobTitle} numberOfLines={1}>{item.jobTitle}</Text>
              <View style={styles.bottomRow}>
                <Text style={[styles.lastMsg, item.unread > 0 && { fontWeight: '600', color: '#1e293b' }]} numberOfLines={1}>{item.lastMsg}</Text>
                {item.unread > 0 && <View style={styles.badge}><Text style={styles.badgeTxt}>{item.unread}</Text></View>}
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  row: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, gap: 14, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  avatar: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { fontSize: 18, fontWeight: '700', color: '#fff' },
  info: { flex: 1 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3 },
  name: { fontSize: 15, fontWeight: '700', color: '#1e293b' },
  time: { fontSize: 12, color: '#94a3b8' },
  jobTitle: { fontSize: 12, color: '#6366f1', fontWeight: '500', marginBottom: 4 },
  bottomRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  lastMsg: { flex: 1, fontSize: 13, color: '#64748b' },
  badge: { backgroundColor: '#ef4444', borderRadius: 10, minWidth: 20, height: 20, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  badgeTxt: { color: '#fff', fontSize: 11, fontWeight: '700' },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyTxt: { fontSize: 16, color: '#94a3b8' },
});
