import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';

const NEARBY_JOBS = [
  { id: '1', title: 'Trần thạch cao phòng khách 30m²', address: 'Q.1, TP.HCM', budget: 5000000, bids: 3 },
  { id: '2', title: 'Vách ngăn phòng ngủ', address: 'Q.3, TP.HCM', budget: 3500000, bids: 5 },
  { id: '3', title: 'Vách kính thạch cao văn phòng', address: 'Q.10, TP.HCM', budget: 6000000, bids: 0 },
];
const fmt = (n: number) => n.toLocaleString('vi-VN') + '₫';

export default function WorkerDashboardScreen() {
  const nav = useNavigation<any>();
  const { user } = useAuth();
  const firstName = user?.name?.split(' ').pop() ?? 'bạn';

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Xin chào, {firstName}! 👷</Text>
          <Text style={styles.sub}>Sẵn sàng nhận việc hôm nay?</Text>
        </View>
        <TouchableOpacity onPress={() => nav.navigate('Notifications')}><Text style={styles.bell}>🔔</Text></TouchableOpacity>
      </View>

      {/* Wallet card */}
      <View style={styles.walletCard}>
        <Text style={styles.walletLabel}>Số dư ví</Text>
        <Text style={styles.walletAmount}>9.690.000 ₫</Text>
        <TouchableOpacity style={styles.withdrawBtn} onPress={() => nav.navigate('Thu nhập', { screen: 'Withdraw' })} activeOpacity={0.85}>
          <Text style={styles.withdrawBtnTxt}>Rút tiền →</Text>
        </TouchableOpacity>
      </View>

      {/* Stats 2x2 */}
      <View style={styles.statsGrid}>
        <StatCard val="18" label="Hoàn thành" color="#10b981" icon="✅" />
        <StatCard val="1" label="Đang thi công" color="#f59e0b" icon="⚒️" />
        <StatCard val="2" label="Chờ phản hồi" color="#0ea5e9" icon="⏳" />
        <StatCard val="95%" label="Tỷ lệ thành công" color="#6366f1" icon="🏆" />
      </View>

      {/* Active job */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Công việc đang thực hiện</Text>
        <View style={styles.activeCard}>
          <View style={styles.activeTop}>
            <Text style={styles.activeTitle}>Trần thạch cao phòng khách 30m²</Text>
            <View style={styles.statusBadge}><Text style={styles.statusTxt}>⚒ Đang thi công</Text></View>
          </View>
          <Text style={styles.activeAddress}>📍 123 Lê Lợi, Q.1, TP.HCM</Text>
          <Text style={styles.progressLabel}>Tiến độ tổng thể: 53%</Text>
          <View style={styles.progressBar}><View style={[styles.progressFill, { width: '53%' }]} /></View>
          <View style={styles.activeActions}>
            <TouchableOpacity style={styles.updateBtn} onPress={() => nav.navigate('Công việc', { screen: 'UpdateProgress' })} activeOpacity={0.85}><Text style={styles.updateBtnTxt}>📸 Cập nhật tiến độ</Text></TouchableOpacity>
            <TouchableOpacity style={styles.chatBtn} onPress={() => nav.navigate('Hồ sơ', { screen: 'ChatList' })} activeOpacity={0.85}><Text style={styles.chatBtnTxt}>💬</Text></TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Rating */}
      <View style={styles.ratingRow}>
        <Text style={styles.ratingTxt}>⭐ 4.8</Text>
        <Text style={styles.ratingLabel}> (23 đánh giá)</Text>
      </View>

      {/* Nearby jobs */}
      <View style={styles.section}>
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Việc mới gần bạn</Text>
          <TouchableOpacity onPress={() => nav.navigate('Tìm việc')}><Text style={styles.seeAll}>Xem tất cả →</Text></TouchableOpacity>
        </View>
        {NEARBY_JOBS.map(j => (
          <TouchableOpacity key={j.id} style={styles.jobCard} onPress={() => nav.navigate('Tìm việc', { screen: 'JobDetail', params: { jobId: j.id } })} activeOpacity={0.85}>
            <Text style={styles.jobTitle}>{j.title}</Text>
            <Text style={styles.jobAddr}>📍 {j.address}</Text>
            <View style={styles.jobFooter}>
              <Text style={styles.jobBudget}>{fmt(j.budget)}</Text>
              <Text style={styles.jobBids}>{j.bids} báo giá</Text>
              <TouchableOpacity style={styles.bidBtn} onPress={() => nav.navigate('Tìm việc', { screen: 'SubmitBid', params: { jobId: j.id } })} activeOpacity={0.85}><Text style={styles.bidBtnTxt}>Gửi báo giá</Text></TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

function StatCard({ val, label, color, icon }: any) {
  return (
    <View style={[styles.statCard, { backgroundColor: color }]}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statVal}>{val}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 54, paddingBottom: 16 },
  greeting: { fontSize: 20, fontWeight: '800', color: '#1e293b' },
  sub: { fontSize: 13, color: '#64748b', marginTop: 2 },
  bell: { fontSize: 22 },
  walletCard: { backgroundColor: '#6366f1', marginHorizontal: 20, borderRadius: 16, padding: 20, marginBottom: 20, shadowColor: '#6366f1', shadowOpacity: 0.35, shadowRadius: 10, elevation: 6 },
  walletLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 14, marginBottom: 6 },
  walletAmount: { fontSize: 32, fontWeight: '900', color: '#fff', marginBottom: 14 },
  withdrawBtn: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  withdrawBtnTxt: { color: '#fff', fontWeight: '700', fontSize: 14 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 20, gap: 10, marginBottom: 20 },
  statCard: { width: '48%', borderRadius: 14, padding: 16, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 6, elevation: 3 },
  statIcon: { fontSize: 22, marginBottom: 6 },
  statVal: { fontSize: 22, fontWeight: '900', color: '#fff' },
  statLabel: { fontSize: 11, color: '#fff', opacity: 0.85, textAlign: 'center', marginTop: 4 },
  section: { paddingHorizontal: 20, marginBottom: 20 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#1e293b', marginBottom: 12 },
  seeAll: { fontSize: 13, color: '#6366f1', fontWeight: '500' },
  activeCard: { backgroundColor: '#fff', borderRadius: 14, padding: 16, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  activeTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8, gap: 8 },
  activeTitle: { flex: 1, fontSize: 15, fontWeight: '700', color: '#1e293b' },
  statusBadge: { backgroundColor: '#fef3c7', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  statusTxt: { fontSize: 12, color: '#d97706', fontWeight: '600' },
  activeAddress: { fontSize: 13, color: '#64748b', marginBottom: 12 },
  progressLabel: { fontSize: 12, color: '#64748b', marginBottom: 6 },
  progressBar: { height: 8, backgroundColor: '#e2e8f0', borderRadius: 4, marginBottom: 14 },
  progressFill: { height: 8, backgroundColor: '#10b981', borderRadius: 4 },
  activeActions: { flexDirection: 'row', gap: 10 },
  updateBtn: { flex: 1, backgroundColor: '#6366f1', borderRadius: 20, paddingVertical: 10, alignItems: 'center' },
  updateBtnTxt: { color: '#fff', fontWeight: '700', fontSize: 13 },
  chatBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: '#6366f1', alignItems: 'center', justifyContent: 'center' },
  chatBtnTxt: { fontSize: 18 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 20 },
  ratingTxt: { fontSize: 18, fontWeight: '800', color: '#f59e0b' },
  ratingLabel: { fontSize: 14, color: '#64748b' },
  jobCard: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  jobTitle: { fontSize: 14, fontWeight: '700', color: '#1e293b', marginBottom: 4 },
  jobAddr: { fontSize: 12, color: '#64748b', marginBottom: 10 },
  jobFooter: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  jobBudget: { fontSize: 14, fontWeight: '700', color: '#10b981', flex: 1 },
  jobBids: { fontSize: 12, color: '#64748b' },
  bidBtn: { backgroundColor: '#6366f1', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 8 },
  bidBtnTxt: { color: '#fff', fontSize: 12, fontWeight: '700' },
});
