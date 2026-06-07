import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const fmt = (n: number) => n.toLocaleString('vi-VN') + ' ₫';
const MONTHS = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6'];
const AMOUNTS = [2.1, 3.5, 1.8, 4.2, 3.8, 7.3];
const maxAmt = Math.max(...AMOUNTS);
const TRANSACTIONS = [
  { id: 't1', type: 'received', amount: 4275000, desc: 'Nhận tiền: Trần thạch cao phòng khách', date: '28/06/2024' },
  { id: 't2', type: 'fee', amount: -225000, desc: 'Phí sàn 5%', date: '28/06/2024' },
  { id: 't3', type: 'received', amount: 3040000, desc: 'Nhận tiền: Vách ngăn phòng ngủ', date: '20/06/2024' },
  { id: 't4', type: 'withdrawal', amount: -5000000, desc: 'Rút về Vietcombank ****1234', date: '15/06/2024' },
  { id: 't5', type: 'received', amount: 7600000, desc: 'Nhận tiền: Sơn bả toàn bộ căn hộ', date: '10/06/2024' },
  { id: 't6', type: 'received', amount: 3800000, desc: 'Nhận tiền: Phào chỉ trang trí', date: '01/06/2024' },
];

export default function EarningsScreen() {
  const nav = useNavigation<any>();
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Balance card */}
      <View style={styles.balanceCard}>
        <Text style={styles.balLabel}>Số dư khả dụng</Text>
        <Text style={styles.balAmount}>{fmt(9690000)}</Text>
        <TouchableOpacity style={styles.withdrawBtn} onPress={() => nav.navigate('Withdraw')} activeOpacity={0.85}>
          <Text style={styles.withdrawBtnTxt}>Rút tiền →</Text>
        </TouchableOpacity>
      </View>

      {/* Stats cards */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: '#d1fae5' }]}>
          <Text style={styles.statLabel}>Tháng này</Text>
          <Text style={[styles.statVal, { color: '#059669' }]}>{fmt(7315000)}</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#ede9fe' }]}>
          <Text style={styles.statLabel}>Tổng cộng</Text>
          <Text style={[styles.statVal, { color: '#6366f1' }]}>{fmt(22490000)}</Text>
        </View>
      </View>

      {/* Chart */}
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Thu nhập 6 tháng gần đây</Text>
        <View style={styles.chart}>
          {AMOUNTS.map((a, i) => (
            <View key={i} style={styles.barWrap}>
              <Text style={styles.barAmt}>{a}tr</Text>
              <View style={styles.barOuter}>
                <View style={[styles.barInner, { height: `${(a / maxAmt) * 100}%` as any }]} />
              </View>
              <Text style={styles.barLabel}>{MONTHS[i]}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Transactions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Lịch sử giao dịch</Text>
        {TRANSACTIONS.map(t => (
          <View key={t.id} style={styles.txRow}>
            <View style={[styles.txIcon, { backgroundColor: t.type === 'received' ? '#d1fae5' : t.type === 'fee' ? '#fee2e2' : '#fef3c7' }]}>
              <Text style={styles.txIconTxt}>{t.type === 'received' ? '↓' : '↑'}</Text>
            </View>
            <View style={styles.txInfo}>
              <Text style={styles.txDesc} numberOfLines={1}>{t.desc}</Text>
              <Text style={styles.txDate}>{t.date}</Text>
            </View>
            <Text style={[styles.txAmount, { color: t.type === 'received' ? '#059669' : '#ef4444' }]}>
              {t.amount > 0 ? '+' : ''}{fmt(t.amount)}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  balanceCard: { backgroundColor: '#6366f1', padding: 28, alignItems: 'center', shadowColor: '#6366f1', shadowOpacity: 0.35, shadowRadius: 10, elevation: 6 },
  balLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 14, marginBottom: 6 },
  balAmount: { fontSize: 36, fontWeight: '900', color: '#fff', marginBottom: 16 },
  withdrawBtn: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, paddingHorizontal: 20, paddingVertical: 10 },
  withdrawBtnTxt: { color: '#fff', fontWeight: '700', fontSize: 14 },
  statsRow: { flexDirection: 'row', gap: 12, padding: 16 },
  statCard: { flex: 1, borderRadius: 14, padding: 14 },
  statLabel: { fontSize: 12, color: '#374151', marginBottom: 4 },
  statVal: { fontSize: 16, fontWeight: '800' },
  chartCard: { backgroundColor: '#fff', borderRadius: 16, marginHorizontal: 16, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  chartTitle: { fontSize: 15, fontWeight: '700', color: '#1e293b', marginBottom: 16 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 120, gap: 8 },
  barWrap: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' },
  barAmt: { fontSize: 9, color: '#64748b', marginBottom: 4 },
  barOuter: { width: '100%', flex: 1, justifyContent: 'flex-end' },
  barInner: { width: '100%', backgroundColor: '#6366f1', borderRadius: 6, minHeight: 8 },
  barLabel: { fontSize: 11, color: '#94a3b8', marginTop: 6, fontWeight: '600' },
  section: { paddingHorizontal: 16 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#1e293b', marginBottom: 12 },
  txRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 8, gap: 12, shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 4, elevation: 1 },
  txIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  txIconTxt: { fontSize: 18, fontWeight: '800', color: '#374151' },
  txInfo: { flex: 1 },
  txDesc: { fontSize: 13, fontWeight: '600', color: '#1e293b' },
  txDate: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
  txAmount: { fontSize: 14, fontWeight: '800' },
});
