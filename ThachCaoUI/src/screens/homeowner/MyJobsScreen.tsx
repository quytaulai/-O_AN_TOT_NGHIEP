import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const JOB_TYPES = ['Trần thạch cao', 'Vách ngăn', 'Ốp tường', 'Phào chỉ trang trí', 'Sơn bả', 'Toàn bộ công trình'];
const MOCK_JOBS = [
  { id: '1', title: 'Trần thạch cao phòng khách 30m²', type: 'Trần thạch cao', address: '123 Lê Lợi, Q.1, TP.HCM', budget: 5000000, bidsCount: 3, status: 'open', postedAt: '2 giờ trước' },
  { id: '2', title: 'Vách ngăn phòng ngủ', type: 'Vách ngăn', address: '456 Nguyễn Huệ, Q.3, TP.HCM', budget: 3500000, bidsCount: 5, status: 'open', postedAt: '5 giờ trước' },
  { id: '3', title: 'Ốp phào chỉ trang trí', type: 'Phào chỉ trang trí', address: '789 Điện Biên Phủ, Bình Thạnh', budget: 4000000, bidsCount: 2, status: 'in_progress', postedAt: '1 ngày trước' },
  { id: '4', title: 'Sơn bả toàn bộ căn hộ 65m²', type: 'Sơn bả', address: '321 Hoàng Văn Thụ, Tân Bình', budget: 8000000, bidsCount: 7, status: 'completed', postedAt: '5 ngày trước' },
  { id: '5', title: 'Vách kính kết hợp thạch cao', type: 'Vách ngăn', address: '555 CMT8, Q.10, TP.HCM', budget: 6000000, bidsCount: 0, status: 'cancelled', postedAt: '1 tuần trước' },
];
const TABS = ['Tất cả', 'Đang tìm thợ', 'Đang thi công', 'Hoàn thành', 'Đã huỷ'];
const STATUS_MAP: Record<string, string> = { 'Đang tìm thợ': 'open', 'Đang thi công': 'in_progress', 'Hoàn thành': 'completed', 'Đã huỷ': 'cancelled' };
const STATUS_COLOR: Record<string, string> = { open: '#10b981', in_progress: '#f59e0b', completed: '#6366f1', cancelled: '#ef4444' };
const STATUS_LABEL: Record<string, string> = { open: 'Đang tìm thợ', in_progress: 'Đang thi công', completed: 'Hoàn thành', cancelled: 'Đã huỷ' };
const fmt = (n: number) => n.toLocaleString('vi-VN') + ' ₫';

export default function MyJobsScreen() {
  const nav = useNavigation<any>();
  const [tab, setTab] = useState('Tất cả');
  const filtered = tab === 'Tất cả' ? MOCK_JOBS : MOCK_JOBS.filter(j => j.status === STATUS_MAP[tab]);

  return (
    <View style={styles.container}>
      {/* Tabs */}
      <FlatList
        data={TABS}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={i => i}
        style={styles.tabs}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12 }}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.tab, item === tab && styles.tabActive]} onPress={() => setTab(item)}>
            <Text style={[styles.tabTxt, item === tab && styles.tabTxtActive]}>{item}</Text>
          </TouchableOpacity>
        )}
      />

      {/* Job list */}
      <FlatList
        data={filtered}
        keyExtractor={j => j.id}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyTxt}>📭 Không có việc nào</Text></View>}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => {
            if (item.status === 'open') nav.navigate('BidsList', { jobId: item.id, title: item.title });
            else if (item.status === 'in_progress') nav.navigate('JobProgress', { jobId: item.id });
          }} activeOpacity={0.85}>
            <View style={styles.cardTop}>
              <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
              <View style={[styles.badge, { backgroundColor: STATUS_COLOR[item.status] + '22' }]}>
                <Text style={[styles.badgeTxt, { color: STATUS_COLOR[item.status] }]}>{STATUS_LABEL[item.status]}</Text>
              </View>
            </View>
            <Text style={styles.address} numberOfLines={1}>📍 {item.address}</Text>
            <View style={styles.cardFooter}>
              <Text style={styles.budget}>{fmt(item.budget)}</Text>
              <Text style={styles.bids}>💼 {item.bidsCount} báo giá</Text>
              <Text style={styles.time}>{item.postedAt}</Text>
            </View>
          </TouchableOpacity>
        )}
      />

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => nav.navigate('PostJob')} activeOpacity={0.85}>
        <Text style={styles.fabTxt}>+ Đăng việc</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  tabs: { backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0', paddingTop: 12 },
  tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, marginRight: 8, backgroundColor: '#f1f5f9' },
  tabActive: { backgroundColor: '#6366f1' },
  tabTxt: { fontSize: 13, fontWeight: '600', color: '#64748b' },
  tabTxtActive: { color: '#fff' },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8, gap: 8 },
  cardTitle: { flex: 1, fontSize: 15, fontWeight: '700', color: '#1e293b' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeTxt: { fontSize: 11, fontWeight: '600' },
  address: { fontSize: 13, color: '#64748b', marginBottom: 12 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  budget: { fontSize: 14, fontWeight: '700', color: '#10b981' },
  bids: { fontSize: 12, color: '#6366f1', fontWeight: '600' },
  time: { fontSize: 11, color: '#94a3b8' },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyTxt: { fontSize: 16, color: '#94a3b8' },
  fab: { position: 'absolute', bottom: 24, right: 20, backgroundColor: '#6366f1', borderRadius: 24, paddingHorizontal: 20, paddingVertical: 14, shadowColor: '#6366f1', shadowOpacity: 0.4, shadowRadius: 10, elevation: 6 },
  fabTxt: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
