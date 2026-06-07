import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';

const ICON_MAP: Record<string, string> = { bid: '💼', accepted: '✅', payment: '💳', progress: '🔨', completed: '🎉', review: '⭐', dispute: '⚠️' };
const NOTIFS = [
  { id: 'n1', type: 'bid', title: 'Báo giá mới nhận được', body: 'Nguyễn Văn Thợ vừa gửi báo giá 4.500.000₫ cho công việc của bạn', read: false, time: '2 phút trước' },
  { id: 'n2', type: 'accepted', title: 'Báo giá được chọn', body: 'Chúc mừng! Báo giá của bạn đã được chủ nhà chấp nhận', read: false, time: '1 giờ trước' },
  { id: 'n3', type: 'payment', title: 'Thanh toán thành công', body: 'Chủ nhà đã thanh toán 4.500.000₫ vào hệ thống Escrow', read: true, time: '3 giờ trước' },
  { id: 'n4', type: 'progress', title: 'Cập nhật tiến độ', body: 'Thợ vừa cập nhật tiến độ: Giai đoạn 2 đạt 60% hoàn thành', read: true, time: '1 ngày trước' },
  { id: 'n5', type: 'completed', title: 'Công việc hoàn thành! 🎉', body: 'Thợ báo hoàn thành. Vui lòng kiểm tra và xác nhận để giải phóng tiền', read: false, time: '2 ngày trước' },
  { id: 'n6', type: 'review', title: 'Đánh giá mới từ chủ nhà', body: 'Trần Thị B đã để lại đánh giá 5⭐ cho bạn. Cảm ơn!', read: true, time: '3 ngày trước' },
];

export default function NotificationsScreen() {
  const [notifs, setNotifs] = useState(NOTIFS);
  const markAll = () => setNotifs(n => n.map(x => ({ ...x, read: true })));
  const markOne = (id: string) => setNotifs(n => n.map(x => x.id === id ? { ...x, read: true } : x));
  const unread = notifs.filter(n => !n.read).length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Thông báo {unread > 0 && <Text style={styles.badge}> {unread} </Text>}</Text>
        {unread > 0 && <TouchableOpacity onPress={markAll}><Text style={styles.markAll}>Đánh dấu tất cả đã đọc</Text></TouchableOpacity>}
      </View>

      <FlatList
        data={notifs}
        keyExtractor={n => n.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.item, !item.read && styles.itemUnread]} onPress={() => markOne(item.id)} activeOpacity={0.85}>
            {!item.read && <View style={styles.unreadDot} />}
            <View style={styles.iconBox}><Text style={styles.icon}>{ICON_MAP[item.type]}</Text></View>
            <View style={styles.content}>
              <Text style={[styles.title, !item.read && styles.titleUnread]}>{item.title}</Text>
              <Text style={styles.body} numberOfLines={2}>{item.body}</Text>
              <Text style={styles.time}>{item.time}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 54, paddingBottom: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#1e293b' },
  badge: { backgroundColor: '#ef4444', color: '#fff', fontSize: 12, fontWeight: '700', borderRadius: 10, paddingHorizontal: 6 },
  markAll: { fontSize: 13, color: '#6366f1', fontWeight: '600' },
  item: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, gap: 12, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1, position: 'relative' },
  itemUnread: { backgroundColor: '#faf5ff', borderLeftWidth: 3, borderLeftColor: '#6366f1' },
  unreadDot: { position: 'absolute', top: 14, right: 14, width: 8, height: 8, borderRadius: 4, backgroundColor: '#6366f1' },
  iconBox: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#f1f5f9', alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 22 },
  content: { flex: 1 },
  title: { fontSize: 14, fontWeight: '500', color: '#64748b', marginBottom: 4 },
  titleUnread: { fontWeight: '700', color: '#1e293b' },
  body: { fontSize: 13, color: '#64748b', lineHeight: 19, marginBottom: 6 },
  time: { fontSize: 12, color: '#94a3b8' },
});
