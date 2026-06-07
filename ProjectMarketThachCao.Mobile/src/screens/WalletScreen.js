import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, FlatList, RefreshControl, Modal, TextInput, Alert, Platform, StatusBar } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import api from '../services/api';
import { Wallet, PlusCircle, ArrowDownCircle, ArrowUpCircle, CheckCircle, Clock, XCircle, Building, CreditCard, User, ArrowLeft } from 'lucide-react-native';

export default function WalletScreen({ navigation }) {
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Deposit State
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [depositAmount, setDepositAmount] = useState('');
  const [depositing, setDepositing] = useState(false);

  // Withdraw State
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [withdrawing, setWithdrawing] = useState(false);

  const fetchWallet = async () => {
    try {
      const response = await api.get('/wallets/my-wallet');
      console.log('Wallet Data:', response.data);
      setWallet(response.data);
    } catch (error) {
      console.error('Failed to fetch wallet:', error);
      Alert.alert('Lỗi', 'Không thể tải thông tin ví.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchWallet();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchWallet();
  };

  const handleDeposit = async () => {
    const amount = parseFloat(depositAmount);
    if (isNaN(amount) || amount < 10000) {
      Alert.alert('Lỗi', 'Số tiền nạp tối thiểu là 10,000 VNĐ');
      return;
    }

    setDepositing(true);
    try {
      const response = await api.post('/wallets/create-deposit-url', { amount });
      if (response.data && response.data.paymentUrl) {
        setShowDepositModal(false);
        setDepositAmount('');
        await WebBrowser.openBrowserAsync(response.data.paymentUrl);
        fetchWallet(); // Refresh balance after browser closes
      }
    } catch (error) {
      console.error('Lỗi tạo link nạp tiền:', error);
      Alert.alert('Lỗi', 'Đã xảy ra sự cố khi kết nối đến VNPay.');
    } finally {
      setDepositing(false);
    }
  };

  const handleWithdraw = async () => {
    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount < 50000) {
      Alert.alert('Lỗi', 'Số tiền rút tối thiểu là 50,000 VNĐ');
      return;
    }
    if (!bankName.trim() || !accountNumber.trim() || !accountName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin ngân hàng.');
      return;
    }

    setWithdrawing(true);
    try {
      await api.post('/wallets/withdraw', {
        amount,
        bankName,
        accountNumber,
        accountName
      });
      setShowWithdrawModal(false);
      setWithdrawAmount('');
      Alert.alert('Thành công', 'Đã gửi yêu cầu rút tiền. Vui lòng chờ admin duyệt.');
      fetchWallet();
    } catch (error) {
      console.error('Lỗi rút tiền:', error);
      Alert.alert('Lỗi', error.response?.data || 'Không thể gửi yêu cầu rút tiền.');
    } finally {
      setWithdrawing(false);
    }
  };

  const getTransactionIcon = (type) => {
    if (type === 'Deposit') return <ArrowDownCircle color="#10b981" size={24} />;
    if (type.includes('Withdraw')) return <ArrowUpCircle color="#ef4444" size={24} />;
    if (type === 'Escrow' || type === 'Payment') return <ArrowUpCircle color="#f59e0b" size={24} />;
    if (type === 'Refund') return <ArrowDownCircle color="#3b82f6" size={24} />;
    return <Clock color="#64748b" size={24} />;
  };

  const renderTransaction = ({ item }) => {
    const isPositive = item.amount > 0 || item.type === 'Deposit' || item.type === 'Refund';
    return (
      <View style={styles.transactionCard}>
        <View style={styles.transactionIconBox}>
          {getTransactionIcon(item.type)}
        </View>
        <View style={styles.transactionInfo}>
          <Text style={styles.transactionDesc} numberOfLines={2}>{item.description}</Text>
          <Text style={styles.transactionDate}>{new Date(item.createdAt).toLocaleString('vi-VN')}</Text>
        </View>
        <Text style={[styles.transactionAmount, { color: isPositive ? '#10b981' : '#ef4444' }]}>
          {isPositive ? '+' : '-'}{Math.abs(item.amount).toLocaleString()}đ
        </Text>
      </View>
    );
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#2563eb" style={{ flex: 1, justifyContent: 'center' }} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft color="#fff" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ví Điện Tử</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.card}>
        <View style={styles.walletHeader}>
          <Wallet color="#2563eb" size={28} />
          <Text style={styles.walletLabel}>Số dư khả dụng</Text>
        </View>
        <Text style={styles.balance}>{wallet ? `${wallet.balance.toLocaleString()} VNĐ` : '0 VNĐ'}</Text>
        
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => setShowDepositModal(true)}>
            <ArrowDownCircle color="#fff" size={20} />
            <Text style={styles.actionBtnText}>Nạp Tiền</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.withdrawBtn]} onPress={() => setShowWithdrawModal(true)}>
            <ArrowUpCircle color="#2563eb" size={20} />
            <Text style={[styles.actionBtnText, { color: '#2563eb' }]}>Rút Tiền</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.historyContainer}>
        <Text style={styles.sectionTitle}>Lịch sử giao dịch</Text>
        <FlatList
          data={wallet?.transactions || wallet?.Transactions || []}
          keyExtractor={(item, index) => item?.transactionId?.toString() || index.toString()}
          renderItem={renderTransaction}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={<Text style={styles.emptyText}>Chưa có giao dịch nào.</Text>}
        />
      </View>

      <Modal visible={showDepositModal} animationType="fade" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Nạp Tiền VNPay</Text>
            <Text style={styles.modalLabel}>Nhập số tiền muốn nạp (VNĐ):</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Ví dụ: 100000"
              keyboardType="numeric"
              value={depositAmount}
              onChangeText={setDepositAmount}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowDepositModal(false)}>
                <Text style={styles.modalCancelText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSubmitBtn} onPress={handleDeposit} disabled={depositing}>
                {depositing ? <ActivityIndicator color="#fff" /> : <Text style={styles.modalSubmitText}>Thanh Toán</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showWithdrawModal} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Yêu Cầu Rút Tiền</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.modalLabel}>Số tiền rút (VNĐ)</Text>
              <TextInput style={styles.modalInput} keyboardType="numeric" placeholder="Tối thiểu 50,000" value={withdrawAmount} onChangeText={setWithdrawAmount} />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.modalLabel}>Tên Ngân hàng</Text>
              <View style={styles.inputWithIcon}>
                <Building size={18} color="#94a3b8" />
                <TextInput style={styles.inputField} placeholder="VD: Vietcombank, MB Bank..." value={bankName} onChangeText={setBankName} />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.modalLabel}>Số tài khoản</Text>
              <View style={styles.inputWithIcon}>
                <CreditCard size={18} color="#94a3b8" />
                <TextInput style={styles.inputField} placeholder="Nhập số tài khoản" keyboardType="numeric" value={accountNumber} onChangeText={setAccountNumber} />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.modalLabel}>Tên chủ tài khoản</Text>
              <View style={styles.inputWithIcon}>
                <User size={18} color="#94a3b8" />
                <TextInput style={styles.inputField} placeholder="VD: NGUYEN VAN A" autoCapitalize="characters" value={accountName} onChangeText={setAccountName} />
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowWithdrawModal(false)}>
                <Text style={styles.modalCancelText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSubmitBtn} onPress={handleWithdraw} disabled={withdrawing}>
                {withdrawing ? <ActivityIndicator color="#fff" /> : <Text style={styles.modalSubmitText}>Gửi Yêu Cầu</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#3b82f6', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight + 10 : 50, paddingBottom: 15, paddingHorizontal: 15 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  backBtn: { padding: 5 },
  card: { backgroundColor: '#fff', margin: 15, padding: 20, borderRadius: 15, elevation: 3, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5 },
  walletHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 10 },
  walletLabel: { color: '#64748b', fontSize: 14 },
  balance: { color: '#1e293b', fontSize: 32, fontWeight: 'bold', marginBottom: 20 },
  actionRow: { flexDirection: 'row', gap: 15, width: '100%' },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#2563eb', paddingVertical: 12, borderRadius: 8, gap: 8 },
  actionBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  withdrawBtn: { backgroundColor: '#eff6ff', borderWidth: 1, borderColor: '#bfdbfe' },
  
  historyContainer: { flex: 1, paddingHorizontal: 15 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#1e293b', marginBottom: 10 },
  listContent: { paddingBottom: 20 },
  emptyText: { textAlign: 'center', color: '#64748b', marginTop: 20 },
  
  transactionCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 8, elevation: 1 },
  transactionIconBox: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#f1f5f9', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  transactionInfo: { flex: 1 },
  transactionDesc: { fontSize: 13, color: '#334155', fontWeight: '500' },
  transactionDate: { fontSize: 11, color: '#94a3b8', marginTop: 2 },
  transactionAmount: { fontSize: 14, fontWeight: 'bold', marginLeft: 10 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalBox: { width: '90%', backgroundColor: '#fff', borderRadius: 16, padding: 20, elevation: 5 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#0f172a', marginBottom: 20, textAlign: 'center' },
  inputGroup: { marginBottom: 15 },
  modalLabel: { fontSize: 14, color: '#475569', marginBottom: 6, fontWeight: '500' },
  modalInput: { borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 8, padding: 12, fontSize: 16, backgroundColor: '#f8fafc' },
  inputWithIcon: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 8, backgroundColor: '#f8fafc', paddingHorizontal: 10 },
  inputField: { flex: 1, padding: 12, fontSize: 16 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  modalCancelBtn: { flex: 1, padding: 14, borderRadius: 8, backgroundColor: '#f1f5f9', alignItems: 'center' },
  modalCancelText: { color: '#64748b', fontWeight: 'bold', fontSize: 16 },
  modalSubmitBtn: { flex: 1, padding: 14, borderRadius: 8, backgroundColor: '#2563eb', alignItems: 'center' },
  modalSubmitText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});
