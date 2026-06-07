import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';

const fmt = (n: number) => n.toLocaleString('vi-VN') + ' ₫';
const JOBS = [
  { id: '1', title: 'Trần thạch cao phòng khách 30m²', date: '28/06/2024', amount: 4275000, rating: 5, review: 'Thợ làm rất chuyên nghiệp, sạch sẽ, đúng hẹn.' },
  { id: '2', title: 'Vách ngăn phòng ngủ', date: '20/06/2024', amount: 3040000, rating: 4, review: 'Làm việc nhanh, gọn. Sẽ thuê lại.' },
  { id: '3', title: 'Sơn bả tường toàn bộ căn hộ 65m²', date: '10/06/2024', amount: 7600000, rating: 5, review: 'Chất lượng rất tốt, bề mặt mịn đẹp.' },
  { id: '4', title: 'Phào chỉ trang trí phòng khách', date: '25/05/2024', amount: 3800000, rating: 5, review: 'Tỉ mỉ và chỉnh chu. Rất hài lòng!' },
];

export default function CompletedJobsScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.summaryCard}>
        <Text style={styles.sumTitle}>Tổng cộng</Text>
        <Text style={styles.sumAmount}>{fmt(JOBS.reduce((a, j) => a + j.amount, 0))}</Text>
        <Text style={styles.sumLabel}>{JOBS.length} công trình hoàn thành</Text>
      </View>
      <FlatList
        data={JOBS}
        keyExtractor={j => j.id}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyEmoji}>📭</Text><Text style={styles.emptyTxt}>Chưa có việc hoàn thành</Text></View>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.jobTitle} numberOfLines={2}>{item.title}</Text>
              <Text style={styles.amount}>{fmt(item.amount)}</Text>
            </View>
            <View style={styles.starsRow}>
              {[1,2,3,4,5].map(i => <Text key={i} style={[styles.star, i <= item.rating && styles.starActive]}>★</Text>)}
              <Text style={styles.ratingVal}>{item.rating}.0</Text>
            </View>
            <Text style={styles.review} numberOfLines={2}>"{item.review}"</Text>
            <Text style={styles.date}>✅ Hoàn thành: {item.date}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  summaryCard: { backgroundColor: '#6366f1', padding: 20, alignItems: 'center', paddingTop: 12, paddingBottom: 20 },
  sumTitle: { color: 'rgba(255,255,255,0.75)', fontSize: 13 },
  sumAmount: { fontSize: 30, fontWeight: '900', color: '#fff', marginVertical: 4 },
  sumLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 13 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 10 },
  jobTitle: { flex: 1, fontSize: 15, fontWeight: '700', color: '#1e293b' },
  amount: { fontSize: 15, fontWeight: '800', color: '#10b981' },
  starsRow: { flexDirection: 'row', alignItems: 'center', gap: 2, marginBottom: 8 },
  star: { fontSize: 16, color: '#e2e8f0' },
  starActive: { color: '#f59e0b' },
  ratingVal: { fontSize: 13, color: '#f59e0b', fontWeight: '700', marginLeft: 4 },
  review: { fontSize: 13, color: '#64748b', fontStyle: 'italic', lineHeight: 19, marginBottom: 8 },
  date: { fontSize: 12, color: '#94a3b8' },
  empty: { alignItems: 'center', marginTop: 60, gap: 8 },
  emptyEmoji: { fontSize: 48 },
  emptyTxt: { fontSize: 16, color: '#94a3b8' },
});
