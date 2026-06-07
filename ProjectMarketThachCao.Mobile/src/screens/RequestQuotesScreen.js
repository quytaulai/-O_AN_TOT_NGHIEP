import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { CheckCircle2, User, DollarSign, Calendar } from 'lucide-react-native';
import api from '../services/api';

export default function RequestQuotesScreen({ route, navigation }) {
  const { requestId, title } = route.params;
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchQuotes();
  }, []);

  const fetchQuotes = async () => {
    try {
      const response = await api.get(`/marketplace/quotes/${requestId}`);
      setQuotes(response.data || []);
    } catch (error) {
      console.error('Failed to fetch quotes:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách báo giá');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptQuote = (quoteId) => {
    Alert.alert(
      "Xác nhận Báo giá",
      "Bạn đồng ý chọn thợ thầu này cho dự án? Sau khi đồng ý, thợ thầu sẽ lên Hợp đồng để bạn ký.",
      [
        { text: "Hủy", style: "cancel" },
        { 
          text: "Đồng ý", 
          onPress: async () => {
            setProcessingId(quoteId);
            try {
              await api.post(`/marketplace/quotes/${quoteId}/status`, { status: 2 });
              Alert.alert('Thành công', 'Đã chấp nhận báo giá. Thợ thầu sẽ sớm tạo hợp đồng cho bạn.');
              navigation.goBack();
            } catch (error) {
              Alert.alert('Lỗi', error.response?.data || 'Không thể cập nhật trạng thái.');
              setProcessingId(null);
            }
          }
        }
      ]
    );
  };

  const renderQuoteItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.contractorInfo}>
          <User size={20} color="#2563eb" />
          <Text style={styles.contractorName}>{item.contractorName}</Text>
        </View>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>
            {item.status === 1 ? 'Chờ duyệt' : item.status === 2 ? 'Đã duyệt' : 'Từ chối'}
          </Text>
        </View>
      </View>

      <View style={styles.totalRow}>
        <DollarSign size={20} color="#10b981" />
        <Text style={styles.totalAmount}>
          {new Intl.NumberFormat('vi-VN').format(item.totalAmount)} VNĐ
        </Text>
      </View>

      <Text style={styles.itemsTitle}>Các hạng mục thi công:</Text>
      {item.items && item.items.map((qi, index) => (
        <View key={index} style={styles.quoteItemRow}>
          <Text style={styles.qiName}>- {qi.itemName}</Text>
          <Text style={styles.qiDetail}>
            {qi.quantity} x {new Intl.NumberFormat('vi-VN').format(qi.unitPrice)}
          </Text>
        </View>
      ))}

      {item.status === 1 && (
        <TouchableOpacity 
          style={styles.acceptBtn} 
          onPress={() => handleAcceptQuote(item.quoteId)}
          disabled={processingId !== null}
        >
          {processingId === item.quoteId ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <CheckCircle2 size={18} color="#fff" />
              <Text style={styles.acceptBtnText}>Chọn Thợ Này</Text>
            </>
          )}
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle} numberOfLines={2}>Báo giá cho: {title}</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#2563eb" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={quotes}
          keyExtractor={(item) => item.quoteId.toString()}
          renderItem={renderQuoteItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Chưa có thợ thầu nào gửi báo giá.</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  header: { padding: 15, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  headerTitle: { fontSize: 16, fontWeight: 'bold', color: '#0f172a' },
  listContent: { padding: 15 },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 15, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 3, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  contractorInfo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  contractorName: { fontSize: 16, fontWeight: 'bold', color: '#1e40af' },
  statusBadge: { backgroundColor: '#f1f5f9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 12, color: '#475569', fontWeight: 'bold' },
  totalRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 15, backgroundColor: '#ecfdf5', padding: 12, borderRadius: 8 },
  totalAmount: { fontSize: 18, fontWeight: 'bold', color: '#10b981' },
  itemsTitle: { fontSize: 14, fontWeight: 'bold', color: '#334155', marginBottom: 8 },
  quoteItemRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6, paddingLeft: 10 },
  qiName: { fontSize: 13, color: '#475569', flex: 1 },
  qiDetail: { fontSize: 13, color: '#64748b', fontWeight: '500' },
  acceptBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#2563eb', padding: 12, borderRadius: 8, gap: 8, marginTop: 15 },
  acceptBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 15 }
});
