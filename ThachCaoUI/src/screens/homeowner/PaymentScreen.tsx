import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const fmt = (n: number) => n.toLocaleString('vi-VN') + ' ₫';
const METHODS = [
  { id: 'vnpay', label: 'VNPay', sub: 'Quét QR hoặc thanh toán online', icon: '🏦', color: '#0052CC' },
  { id: 'momo', label: 'Ví MoMo', sub: 'Chuyển khoản qua ví MoMo', icon: '💜', color: '#A50064' },
  { id: 'bank', label: 'Chuyển khoản ngân hàng', sub: 'Chuyển khoản thủ công', icon: '🏧', color: '#1e293b' },
];

export default function PaymentScreen() {
  const nav = useNavigation<any>();
  const [method, setMethod] = useState('vnpay');

  const confirm = () => {
    Alert.alert('Xác nhận thanh toán', `Thanh toán ${fmt(4500000)} qua ${METHODS.find(m => m.id === method)?.label}?`, [
      { text: 'Huỷ', style: 'cancel' },
      { text: 'Xác nhận', onPress: () => Alert.alert('Thanh toán thành công! 🎉', 'Tiền đã vào Escrow. Thợ sẽ bắt đầu thi công.', [{ text: 'OK', onPress: () => nav.navigate('MyJobs') }]) },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      {/* Amount */}
      <View style={styles.amountCard}>
        <Text style={styles.amountLabel}>Số tiền thanh toán</Text>
        <Text style={styles.amount}>{fmt(4500000)}</Text>
        <Text style={styles.contractRef}>Hợp đồng HD-20240622-001</Text>
      </View>

      {/* Method */}
      <Text style={styles.sectionTitle}>Phương thức thanh toán</Text>
      {METHODS.map(m => (
        <TouchableOpacity key={m.id} style={[styles.methodCard, method === m.id && styles.methodCardActive]} onPress={() => setMethod(m.id)} activeOpacity={0.85}>
          <Text style={styles.methodIcon}>{m.icon}</Text>
          <View style={styles.methodInfo}>
            <Text style={[styles.methodLabel, method === m.id && { color: '#6366f1' }]}>{m.label}</Text>
            <Text style={styles.methodSub}>{m.sub}</Text>
          </View>
          <View style={[styles.radio, method === m.id && styles.radioActive]}>
            {method === m.id && <View style={styles.radioDot} />}
          </View>
        </TouchableOpacity>
      ))}

      {/* Escrow info */}
      <View style={styles.escrow}>
        <Text style={styles.escrowIcon}>🛡️</Text>
        <Text style={styles.escrowTxt}>Tiền được giữ an toàn trong hệ thống Escrow. Chỉ chuyển cho thợ sau khi bạn xác nhận hoàn thành.</Text>
      </View>

      <TouchableOpacity style={styles.confirmBtn} onPress={confirm} activeOpacity={0.85}>
        <Text style={styles.confirmBtnTxt}>🔒 Xác nhận thanh toán</Text>
      </TouchableOpacity>

      <Text style={styles.note}>Sau khi thanh toán, tiền sẽ được giữ an toàn cho đến khi bạn xác nhận hoàn thành công việc.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  amountCard: { backgroundColor: '#6366f1', borderRadius: 16, padding: 24, alignItems: 'center', marginBottom: 28, shadowColor: '#6366f1', shadowOpacity: 0.35, shadowRadius: 10, elevation: 6 },
  amountLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 8 },
  amount: { fontSize: 36, fontWeight: '900', color: '#fff' },
  contractRef: { color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 8 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1e293b', marginBottom: 12 },
  methodCard: { backgroundColor: '#fff', borderRadius: 14, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 10, borderWidth: 1.5, borderColor: '#e2e8f0' },
  methodCardActive: { borderColor: '#6366f1', backgroundColor: '#faf5ff' },
  methodIcon: { fontSize: 28 },
  methodInfo: { flex: 1 },
  methodLabel: { fontSize: 15, fontWeight: '700', color: '#1e293b' },
  methodSub: { fontSize: 12, color: '#64748b', marginTop: 2 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: '#e2e8f0', alignItems: 'center', justifyContent: 'center' },
  radioActive: { borderColor: '#6366f1' },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#6366f1' },
  escrow: { flexDirection: 'row', backgroundColor: '#d1fae5', borderRadius: 12, padding: 14, gap: 10, marginTop: 8, marginBottom: 20, alignItems: 'flex-start' },
  escrowIcon: { fontSize: 22 },
  escrowTxt: { flex: 1, fontSize: 13, color: '#065f46', fontWeight: '500', lineHeight: 20 },
  confirmBtn: { backgroundColor: '#6366f1', borderRadius: 24, paddingVertical: 16, alignItems: 'center', shadowColor: '#6366f1', shadowOpacity: 0.35, shadowRadius: 8, elevation: 4 },
  confirmBtnTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },
  note: { textAlign: 'center', fontSize: 12, color: '#94a3b8', marginTop: 16, lineHeight: 18 },
});
