// src/screens/WorkerDashboardScreen.tsx
import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';

const dummyOrders = [
  { id: '1', customer: 'Nguyen Van A', item: 'Gạch Thạch Cao 30x30', status: 'Đang xử lý' },
  { id: '2', customer: 'Tran Thi B', item: 'Gạch Men 60x60', status: 'Hoàn thành' },
  { id: '3', customer: 'Le Van C', item: 'Vữa Thạch Cao', status: 'Chờ xác nhận' },
];

const statusColor: Record<string, string> = {
  'Đang xử lý': '#f59e0b',
  'Hoàn thành': '#10b981',
  'Chờ xác nhận': '#6366f1',
};

export default function WorkerDashboardScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Xin chào, Nhân viên 👷</Text>
        <Text style={styles.subtitle}>Quản lý đơn hàng của bạn hôm nay</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: '#6366f1' }]}>
          <Text style={styles.statNum}>3</Text>
          <Text style={styles.statLabel}>Tổng đơn</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#10b981' }]}>
          <Text style={styles.statNum}>1</Text>
          <Text style={styles.statLabel}>Hoàn thành</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#f59e0b' }]}>
          <Text style={styles.statNum}>1</Text>
          <Text style={styles.statLabel}>Đang xử lý</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Đơn hàng mới nhất</Text>
      <FlatList
        data={dummyOrders}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.orderCard}>
            <View style={styles.orderInfo}>
              <Text style={styles.customerName}>{item.customer}</Text>
              <Text style={styles.orderItem}>{item.item}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: statusColor[item.status] + '22' }]}>
              <Text style={[styles.badgeText, { color: statusColor[item.status] }]}>
                {item.status}
              </Text>
            </View>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 20 }}
      />

      <TouchableOpacity style={styles.addBtn}>
        <Text style={styles.addBtnText}>+ Thêm đơn mới</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', padding: 16 },
  header: { marginBottom: 20 },
  greeting: { fontSize: 22, fontWeight: '700', color: '#1e293b' },
  subtitle: { fontSize: 14, color: '#64748b', marginTop: 4 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  statCard: {
    flex: 1, borderRadius: 12, padding: 14, alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 6, elevation: 3,
  },
  statNum: { fontSize: 28, fontWeight: '800', color: '#fff' },
  statLabel: { fontSize: 11, color: '#fff', marginTop: 2, opacity: 0.9 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#334155', marginBottom: 10 },
  orderCard: {
    backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  orderInfo: { flex: 1 },
  customerName: { fontSize: 15, fontWeight: '600', color: '#1e293b' },
  orderItem: { fontSize: 13, color: '#64748b', marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText: { fontSize: 12, fontWeight: '600' },
  addBtn: {
    backgroundColor: '#6366f1', padding: 14, borderRadius: 12,
    alignItems: 'center', marginTop: 8,
  },
  addBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
