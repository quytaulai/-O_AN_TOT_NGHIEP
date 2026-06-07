import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const fmt = (n: number) => n.toLocaleString('vi-VN') + ' ₫';
const MOCK_BIDS = [
  { id: 'b1', workerName: 'Nguyễn Văn Thợ', initials: 'NT', rating: 4.9, jobs: 52, price: 4500000, timeline: '5 ngày', note: 'Tôi có 5 năm kinh nghiệm làm trần thạch cao, đã hoàn thành 50+ công trình tại TP.HCM. Cam kết chất lượng và đúng tiến độ.', status: 'pending' },
  { id: 'b2', workerName: 'Trần Minh Tuấn', initials: 'TM', rating: 4.6, jobs: 34, price: 5000000, timeline: '7 ngày', note: 'Chuyên thi công trần thạch cao cao cấp, có đội nhóm 3 người. Có thể bắt đầu ngay sau khi ký hợp đồng.', status: 'pending' },
  { id: 'b3', workerName: 'Lê Hoàng Bảo', initials: 'LB', rating: 4.4, jobs: 21, price: 4200000, timeline: '6 ngày', note: 'Giá cả hợp lý, cam kết bảo hành 12 tháng.', status: 'pending' },
];

export default function BidsListScreen() {
  const nav = useNavigation<any>();
  const [bids, setBids] = useState(MOCK_BIDS);

  const accept = (id: string) => {
    Alert.alert('Xác nhận chấp nhận', 'Bạn có chắc muốn chọn thợ này? Một hợp đồng sẽ được tạo tự động.', [
      { text: 'Huỷ', style: 'cancel' },
      { text: 'Chấp nhận', style: 'default', onPress: () => { setBids(b => b.map(x => ({ ...x, status: x.id === id ? 'accepted' : 'rejected' }))); nav.navigate('Contract'); } },
    ]);
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={bids}
        keyExtractor={b => b.id}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyTxt}>📭 Chưa có báo giá nào</Text></View>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <View style={styles.avatar}><Text style={styles.avatarTxt}>{item.initials}</Text></View>
              <View style={styles.workerInfo}>
                <Text style={styles.workerName}>{item.workerName}</Text>
                <View style={styles.ratingRow}>
                  <Text style={styles.stars}>{'⭐'.repeat(Math.round(item.rating))}</Text>
                  <Text style={styles.rating}>{item.rating} · {item.jobs} việc</Text>
                </View>
              </View>
              <Text style={styles.price}>{fmt(item.price)}</Text>
            </View>
            <View style={styles.infoRow}>
              <View style={styles.infoPill}><Text style={styles.infoPillTxt}>⏱ {item.timeline}</Text></View>
            </View>
            <Text style={styles.note} numberOfLines={3}>{item.note}</Text>
            <View style={styles.actions}>
              <TouchableOpacity style={styles.profileBtn} onPress={() => nav.navigate('WorkerPublicProfile')} activeOpacity={0.8}><Text style={styles.profileBtnTxt}>Xem hồ sơ</Text></TouchableOpacity>
              {item.status === 'pending' ? (
                <>
                  <TouchableOpacity style={styles.acceptBtn} onPress={() => accept(item.id)} activeOpacity={0.85}><Text style={styles.acceptBtnTxt}>✓ Chấp nhận</Text></TouchableOpacity>
                </>
              ) : (
                <View style={[styles.statusBadge, { backgroundColor: item.status === 'accepted' ? '#d1fae5' : '#fee2e2' }]}>
                  <Text style={{ color: item.status === 'accepted' ? '#059669' : '#dc2626', fontWeight: '700', fontSize: 13 }}>{item.status === 'accepted' ? '✓ Được chọn' : '✗ Từ chối'}</Text>
                </View>
              )}
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { fontSize: 18, fontWeight: '700', color: '#fff' },
  workerInfo: { flex: 1 },
  workerName: { fontSize: 15, fontWeight: '700', color: '#1e293b' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  stars: { fontSize: 11 },
  rating: { fontSize: 12, color: '#64748b' },
  price: { fontSize: 16, fontWeight: '800', color: '#6366f1' },
  infoRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  infoPill: { backgroundColor: '#f1f5f9', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  infoPillTxt: { fontSize: 12, color: '#374151', fontWeight: '500' },
  note: { fontSize: 13, color: '#64748b', lineHeight: 20, marginBottom: 14 },
  actions: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  profileBtn: { borderWidth: 1.5, borderColor: '#6366f1', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  profileBtnTxt: { color: '#6366f1', fontWeight: '600', fontSize: 13 },
  acceptBtn: { flex: 1, backgroundColor: '#10b981', borderRadius: 20, paddingVertical: 10, alignItems: 'center' },
  acceptBtnTxt: { color: '#fff', fontWeight: '700', fontSize: 13 },
  statusBadge: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyTxt: { fontSize: 16, color: '#94a3b8' },
});
