import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const fmt = (n: number) => n.toLocaleString('vi-VN') + ' ₫';
const TABS = ['Chờ phản hồi', 'Được chọn', 'Từ chối'];
const BIDS = [
  { id: 'b1', jobTitle: 'Trần thạch cao phòng khách 30m²', price: 4500000, timeline: '5 ngày', status: 'pending', date: '22/06/2024', jobId: '1' },
  { id: 'b2', jobTitle: 'Vách ngăn phòng ngủ', price: 3200000, timeline: '3 ngày', status: 'accepted', date: '20/06/2024', jobId: '2' },
  { id: 'b3', jobTitle: 'Vách kính kết hợp thạch cao', price: 5500000, timeline: '7 ngày', status: 'rejected', date: '18/06/2024', jobId: '5' },
];
const STATUS_FILTER: Record<string, string> = { 'Chờ phản hồi': 'pending', 'Được chọn': 'accepted', 'Từ chối': 'rejected' };

export default function MyBidsScreen() {
  const nav = useNavigation<any>();
  const [tab, setTab] = useState('Chờ phản hồi');
  const filtered = BIDS.filter(b => b.status === STATUS_FILTER[tab]);

  return (
    <View style={styles.container}>
      {/* Tabs */}
      <View style={styles.tabsRow}>
        {TABS.map(t => (
          <TouchableOpacity key={t} style={[styles.tab, t === tab && styles.tabActive]} onPress={() => setTab(t)}>
            <Text style={[styles.tabTxt, t === tab && styles.tabTxtActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={b => b.id}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyEmoji}>{tab === 'Được chọn' ? '🎉' : tab === 'Từ chối' ? '😞' : '⏳'}</Text><Text style={styles.emptyTxt}>Không có báo giá nào</Text></View>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <TouchableOpacity onPress={() => nav.navigate('JobDetail', { jobId: item.jobId })} activeOpacity={0.8}>
              <Text style={styles.jobTitle}>{item.jobTitle} →</Text>
            </TouchableOpacity>
            <View style={styles.infoRow}>
              <Text style={styles.price}>{fmt(item.price)}</Text>
              <View style={styles.timelinePill}><Text style={styles.timelineTxt}>⏱ {item.timeline}</Text></View>
            </View>
            <Text style={styles.date}>Gửi ngày {item.date}</Text>
            {item.status === 'accepted' && (
              <TouchableOpacity style={styles.contractBtn} onPress={() => nav.navigate('ActiveContract')} activeOpacity={0.85}>
                <Text style={styles.contractBtnTxt}>✅ Xem hợp đồng →</Text>
              </TouchableOpacity>
            )}
            {item.status === 'pending' && (
              <TouchableOpacity style={styles.withdrawBtn} onPress={() => Alert.alert('Rút báo giá', 'Bạn có chắc muốn rút báo giá này?', [{ text: 'Giữ lại' }, { text: 'Rút', style: 'destructive' }])} activeOpacity={0.85}>
                <Text style={styles.withdrawBtnTxt}>Rút báo giá</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  tabsRow: { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: '#6366f1' },
  tabTxt: { fontSize: 13, fontWeight: '600', color: '#94a3b8' },
  tabTxtActive: { color: '#6366f1' },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  jobTitle: { fontSize: 15, fontWeight: '700', color: '#6366f1', marginBottom: 10 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  price: { fontSize: 18, fontWeight: '800', color: '#10b981', flex: 1 },
  timelinePill: { backgroundColor: '#f1f5f9', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  timelineTxt: { fontSize: 12, color: '#374151', fontWeight: '500' },
  date: { fontSize: 12, color: '#94a3b8', marginBottom: 12 },
  contractBtn: { backgroundColor: '#d1fae5', borderRadius: 20, paddingVertical: 10, alignItems: 'center' },
  contractBtnTxt: { color: '#059669', fontWeight: '700', fontSize: 14 },
  withdrawBtn: { borderWidth: 1.5, borderColor: '#ef4444', borderRadius: 20, paddingVertical: 8, alignItems: 'center' },
  withdrawBtnTxt: { color: '#ef4444', fontWeight: '600', fontSize: 13 },
  empty: { alignItems: 'center', marginTop: 60, gap: 8 },
  emptyEmoji: { fontSize: 48 },
  emptyTxt: { fontSize: 16, color: '#94a3b8' },
});
