import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const fmt = (n: number) => n.toLocaleString('vi-VN') + ' ₫';
const QUICK = [500000, 1000000, 2000000, 5000000];
const BALANCE = 9690000;

export default function WithdrawScreen() {
  const nav = useNavigation<any>();
  const [amount, setAmount] = useState('');
  const confirm = () => {
    const val = Number(amount.replace(/\D/g, ''));
    if (!val || val < 100000) { Alert.alert('Tối thiểu 100.000₫'); return; }
    if (val > BALANCE) { Alert.alert('Số dư không đủ'); return; }
    Alert.alert('Xác nhận rút tiền', `Rút ${fmt(val)} về Vietcombank ****1234?`, [
      { text: 'Huỷ' },
      { text: 'Xác nhận', onPress: () => Alert.alert('Đã gửi yêu cầu! ✅', 'Tiền sẽ được chuyển trong 1-2 ngày làm việc.', [{ text: 'OK', onPress: () => nav.goBack() }]) },
    ]);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Balance */}
        <View style={styles.balCard}>
          <Text style={styles.balLabel}>Số dư khả dụng</Text>
          <Text style={styles.balAmount}>{fmt(BALANCE)}</Text>
        </View>

        {/* Amount input */}
        <Text style={styles.label}>Số tiền muốn rút</Text>
        <View style={styles.amountRow}>
          <TextInput style={styles.amountInput} placeholder="0" value={amount} onChangeText={setAmount} keyboardType="numeric" placeholderTextColor="#94a3b8" textAlign="center" />
          <Text style={styles.currency}>₫</Text>
          <TouchableOpacity onPress={() => setAmount(BALANCE.toString())} style={styles.maxBtn}><Text style={styles.maxBtnTxt}>Tối đa</Text></TouchableOpacity>
        </View>

        {/* Quick amounts */}
        <View style={styles.quickRow}>
          {QUICK.map(q => (
            <TouchableOpacity key={q} style={styles.quickBtn} onPress={() => setAmount(q.toString())} activeOpacity={0.8}>
              <Text style={styles.quickBtnTxt}>{q >= 1000000 ? `${q / 1000000}tr` : `${q / 1000}k`}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Bank account */}
        <Text style={styles.label}>Tài khoản ngân hàng</Text>
        <View style={styles.bankCard}>
          <View style={styles.bankLogo}><Text style={styles.bankLogoTxt}>VCB</Text></View>
          <View style={styles.bankInfo}>
            <Text style={styles.bankName}>Vietcombank</Text>
            <Text style={styles.bankAcc}>**** **** **** 1234</Text>
            <Text style={styles.bankHolder}>NGUYEN VAN THO</Text>
          </View>
          <View style={styles.checkCircle}><Text style={styles.checkMark}>✓</Text></View>
        </View>
        <TouchableOpacity style={styles.addBankBtn}><Text style={styles.addBankBtnTxt}>+ Thêm tài khoản mới</Text></TouchableOpacity>

        {/* Info */}
        <View style={styles.infoRow}><Text>⏱️</Text><Text style={styles.infoTxt}> Xử lý trong 1-2 ngày làm việc (không tính cuối tuần)</Text></View>

        <TouchableOpacity style={[styles.confirmBtn, !amount && { opacity: 0.4 }]} onPress={confirm} disabled={!amount} activeOpacity={0.85}>
          <Text style={styles.confirmBtnTxt}>✅ Xác nhận rút tiền</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 40, backgroundColor: '#f8fafc' },
  balCard: { backgroundColor: '#f0fdf4', borderRadius: 14, padding: 16, alignItems: 'center', marginBottom: 24, borderWidth: 1.5, borderColor: '#bbf7d0' },
  balLabel: { fontSize: 13, color: '#064e3b', marginBottom: 4 },
  balAmount: { fontSize: 24, fontWeight: '900', color: '#059669' },
  label: { fontSize: 14, fontWeight: '700', color: '#374151', marginBottom: 10, marginTop: 8 },
  amountRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, borderWidth: 2, borderColor: '#6366f1', padding: 16, marginBottom: 12, gap: 8 },
  amountInput: { flex: 1, fontSize: 28, fontWeight: '800', color: '#6366f1' },
  currency: { fontSize: 22, fontWeight: '700', color: '#6366f1' },
  maxBtn: { backgroundColor: '#ede9fe', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6 },
  maxBtnTxt: { color: '#6366f1', fontWeight: '700', fontSize: 12 },
  quickRow: { flexDirection: 'row', gap: 8, marginBottom: 24 },
  quickBtn: { flex: 1, backgroundColor: '#fff', borderRadius: 10, paddingVertical: 10, alignItems: 'center', borderWidth: 1.5, borderColor: '#e2e8f0' },
  quickBtnTxt: { fontSize: 14, fontWeight: '700', color: '#374151' },
  bankCard: { backgroundColor: '#fff', borderRadius: 14, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 10, borderWidth: 2, borderColor: '#6366f1', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 2 },
  bankLogo: { width: 48, height: 48, borderRadius: 10, backgroundColor: '#e8f5e9', alignItems: 'center', justifyContent: 'center' },
  bankLogoTxt: { fontSize: 14, fontWeight: '900', color: '#1b5e20' },
  bankInfo: { flex: 1 },
  bankName: { fontSize: 14, fontWeight: '700', color: '#1e293b' },
  bankAcc: { fontSize: 14, color: '#374151', marginTop: 2, letterSpacing: 2 },
  bankHolder: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
  checkCircle: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center' },
  checkMark: { color: '#fff', fontWeight: '900', fontSize: 14 },
  addBankBtn: { borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 14, paddingVertical: 12, alignItems: 'center', borderStyle: 'dashed', marginBottom: 20, backgroundColor: '#fff' },
  addBankBtnTxt: { color: '#6366f1', fontWeight: '600', fontSize: 14 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#f0f9ff', borderRadius: 10, padding: 12, marginBottom: 24 },
  infoTxt: { flex: 1, fontSize: 13, color: '#0369a1' },
  confirmBtn: { backgroundColor: '#6366f1', borderRadius: 24, paddingVertical: 16, alignItems: 'center', shadowColor: '#6366f1', shadowOpacity: 0.35, shadowRadius: 8, elevation: 4 },
  confirmBtnTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
