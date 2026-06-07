import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl, Alert, Modal, TextInput } from 'react-native';
import { MapPin, DollarSign, Maximize, Clock, CheckCircle2, FileText, Send } from 'lucide-react-native';
import api from '../services/api';

export default function MarketplaceScreen() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isBuying, setIsBuying] = useState(false);

  // Quote state
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [quoteItems, setQuoteItems] = useState([{ itemName: '', quantity: '1', unitPrice: '' }]);
  const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);

  const fetchRequests = async () => {
    try {
      const response = await api.get('/marketplace/requests', {
        params: { pageIndex: 1, pageSize: 50 }
      });
      setRequests(response.data.items || []);
    } catch (error) {
      console.error('Failed to fetch requests:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchRequests();
  };

  const formatCurrency = (val) => {
    if (!val) return 'Thỏa thuận';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);
  };

  const timeAgo = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);
    if (diff < 60) return `${diff} giây trước`;
    if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
    return `${Math.floor(diff / 86400)} ngày trước`;
  };

  const handleBuyLead = (req) => {
    Alert.alert(
      "Xác nhận nhận việc",
      `Bạn đang yêu cầu nhận dự án:\n"${req.title}"\n\nPhí mua thông tin khách hàng: -50.000 VNĐ`,
      [
        { text: "Hủy", style: "cancel" },
        { 
          text: "Đồng ý Mua", 
          onPress: async () => {
            setIsBuying(true);
            try {
              await api.post(`/marketplace/requests/${req.requestId}/buy`);
              Alert.alert('Thành công', 'Mua dự án thành công! Thông tin liên hệ đã được mở.');
              fetchRequests();
            } catch (err) {
              Alert.alert('Lỗi', err.response?.data || 'Có lỗi xảy ra, vui lòng thử lại.');
            } finally {
              setIsBuying(false);
            }
          }
        }
      ]
    );
  };

  const handleOpenQuoteModal = (req) => {
    setSelectedRequest(req);
    setQuoteItems([{ itemName: '', quantity: '1', unitPrice: '' }]);
    setShowQuoteModal(true);
  };

  const handleAddQuoteItem = () => {
    setQuoteItems([...quoteItems, { itemName: '', quantity: '1', unitPrice: '' }]);
  };

  const updateQuoteItem = (index, field, value) => {
    const newItems = [...quoteItems];
    newItems[index][field] = value;
    setQuoteItems(newItems);
  };

  const handleRemoveQuoteItem = (index) => {
    const newItems = quoteItems.filter((_, i) => i !== index);
    setQuoteItems(newItems);
  };

  const handleSubmitQuote = async () => {
    // Validate
    const invalidItems = quoteItems.filter(i => !i.itemName.trim() || !i.unitPrice);
    if (invalidItems.length > 0 || quoteItems.length === 0) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ Tên hạng mục và Đơn giá.');
      return;
    }

    const payloadItems = quoteItems.map(i => ({
      itemName: i.itemName,
      quantity: parseFloat(i.quantity) || 1,
      unitPrice: parseFloat(i.unitPrice.replace(/,/g, '')) || 0
    }));

    const totalAmount = payloadItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);

    setIsSubmittingQuote(true);
    try {
      await api.post('/marketplace/quotes', {
        requestId: selectedRequest.requestId,
        totalAmount: totalAmount,
        items: payloadItems
      });
      Alert.alert('Thành công', 'Đã gửi báo giá thành công! Khách hàng sẽ phản hồi sớm.');
      setShowQuoteModal(false);
      fetchRequests();
    } catch (err) {
      Alert.alert('Lỗi', err.response?.data || 'Có lỗi xảy ra, vui lòng thử lại.');
    } finally {
      setIsSubmittingQuote(false);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>
      
      <View style={styles.infoGrid}>
        <View style={styles.infoItem}>
          <MapPin size={16} color="#64748b" />
          <Text style={styles.infoText}>{item.provinceCode || 'Chưa rõ'}</Text>
        </View>
        <View style={styles.infoItem}>
          <DollarSign size={16} color="#10b981" />
          <Text style={[styles.infoText, { color: '#10b981', fontWeight: 'bold' }]}>
            {formatCurrency(item.budget)}
          </Text>
        </View>
        <View style={styles.infoItem}>
          <Maximize size={16} color="#64748b" />
          <Text style={styles.infoText}>{item.area ? `${item.area} m²` : 'Chưa rõ'}</Text>
        </View>
        <View style={styles.infoItem}>
          <Clock size={16} color="#64748b" />
          <Text style={styles.infoText}>{timeAgo(item.createdAt)}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={[styles.statusBadge, item.status === 1 ? styles.statusOpen : styles.statusClosed]}>
          <Text style={[styles.statusText, item.status === 1 ? styles.statusTextOpen : styles.statusTextClosed]}>
            {item.status === 1 ? 'Đang mở' : 'Đã có thợ'}
          </Text>
        </View>

        {item.isBought ? (
          <TouchableOpacity 
            style={[styles.buyBtn, { backgroundColor: '#10b981' }]} 
            onPress={() => handleOpenQuoteModal(item)}
          >
            <Text style={styles.buyBtnText}>Báo Giá Ngay</Text>
          </TouchableOpacity>
        ) : (
          item.status === 1 && (
            <TouchableOpacity 
              style={styles.buyBtn} 
              onPress={() => handleBuyLead(item)}
              disabled={isBuying}
            >
              <Text style={styles.buyBtnText}>Nhận Việc Ngay</Text>
            </TouchableOpacity>
          )
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Việc mới cập nhật</Text>
        <Text style={styles.headerCount}>{requests.length} công việc</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#2563eb" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(item) => item.requestId.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2563eb']} />
          }
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>Chưa có dự án nào</Text>
            </View>
          }
        />
      )}

      {/* Quote Modal */}
      <Modal visible={showQuoteModal} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { maxHeight: '90%' }]}>
            <Text style={styles.modalTitle}>Lập Bảng Báo Giá</Text>
            
            <FlatList
              data={quoteItems}
              keyExtractor={(item, index) => index.toString()}
              style={{ marginBottom: 15 }}
              renderItem={({ item, index }) => (
                <View style={styles.quoteItemRow}>
                  <View style={styles.quoteItemHeader}>
                    <Text style={styles.quoteItemLabel}>Hạng mục {index + 1}</Text>
                    {quoteItems.length > 1 && (
                      <TouchableOpacity onPress={() => handleRemoveQuoteItem(index)}>
                        <Text style={styles.quoteItemRemove}>Xóa</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="Tên hạng mục (vd: Sơn bả tường)"
                    value={item.itemName}
                    onChangeText={(v) => updateQuoteItem(index, 'itemName', v)}
                  />
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <TextInput
                      style={[styles.modalInput, { flex: 1 }]}
                      keyboardType="numeric"
                      placeholder="Số lượng"
                      value={item.quantity}
                      onChangeText={(v) => updateQuoteItem(index, 'quantity', v)}
                    />
                    <TextInput
                      style={[styles.modalInput, { flex: 2 }]}
                      keyboardType="numeric"
                      placeholder="Đơn giá (VNĐ)"
                      value={item.unitPrice}
                      onChangeText={(v) => updateQuoteItem(index, 'unitPrice', v)}
                    />
                  </View>
                </View>
              )}
              ListFooterComponent={
                <TouchableOpacity style={styles.addQuoteItemBtn} onPress={handleAddQuoteItem}>
                  <Text style={styles.addQuoteItemBtnText}>+ Thêm Hạng mục</Text>
                </TouchableOpacity>
              }
            />

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Tổng cộng:</Text>
              <Text style={styles.totalValue}>
                {new Intl.NumberFormat('vi-VN').format(
                  quoteItems.reduce((s, i) => s + (parseFloat(i.quantity)||1)*(parseFloat(i.unitPrice.replace(/,/g,''))||0), 0)
                )} VNĐ
              </Text>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowQuoteModal(false)}>
                <Text style={styles.modalCancelText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.modalSubmitBtn} 
                onPress={handleSubmitQuote} 
                disabled={isSubmittingQuote}
              >
                {isSubmittingQuote ? <ActivityIndicator color="#fff" /> : <Text style={styles.modalSubmitText}>Gửi Báo Giá</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0'
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a'
  },
  headerCount: {
    color: '#64748b'
  },
  listContent: {
    padding: 15,
    paddingBottom: 30
  },
  card: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e40af',
    marginBottom: 8
  },
  desc: {
    color: '#475569',
    marginBottom: 15,
    lineHeight: 20
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 15
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '45%',
    gap: 6
  },
  infoText: {
    fontSize: 13,
    color: '#64748b'
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 12
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20
  },
  statusOpen: {
    backgroundColor: '#dbeafe'
  },
  statusClosed: {
    backgroundColor: '#f1f5f9'
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold'
  },
  statusTextOpen: {
    color: '#2563eb'
  },
  statusTextClosed: {
    color: '#64748b'
  },
  buyBtn: { backgroundColor: '#2563eb', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 8 },
  buyBtnText: { color: '#fff', fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalBox: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#0f172a', marginBottom: 20, textAlign: 'center' },
  modalLabel: { fontSize: 14, fontWeight: 'bold', color: '#334155', marginBottom: 8 },
  modalInput: { backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 12, padding: 15, fontSize: 15, marginBottom: 15 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  modalCancelBtn: { flex: 1, padding: 14, borderRadius: 8, backgroundColor: '#f1f5f9', alignItems: 'center' },
  modalCancelText: { color: '#64748b', fontWeight: 'bold', fontSize: 16 },
  modalSubmitBtn: { flex: 1, padding: 14, borderRadius: 8, backgroundColor: '#2563eb', alignItems: 'center' },
  modalSubmitText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  boughtBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  boughtText: { color: '#10b981', fontWeight: 'bold', fontSize: 13 },
  quoteItemRow: { backgroundColor: '#f8fafc', padding: 10, borderRadius: 8, marginBottom: 10, borderWidth: 1, borderColor: '#e2e8f0' },
  quoteItemHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  quoteItemLabel: { fontWeight: 'bold', color: '#475569', fontSize: 13 },
  quoteItemRemove: { color: '#ef4444', fontSize: 13, fontWeight: 'bold' },
  addQuoteItemBtn: { padding: 10, alignItems: 'center', backgroundColor: '#eff6ff', borderRadius: 8, borderWidth: 1, borderColor: '#bfdbfe', borderStyle: 'dashed' },
  addQuoteItemBtnText: { color: '#2563eb', fontWeight: 'bold' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#e2e8f0', marginBottom: 10 },
  totalLabel: { fontSize: 16, fontWeight: 'bold', color: '#1e293b' },
  totalValue: { fontSize: 18, fontWeight: 'bold', color: '#10b981' },
  emptyBox: { alignItems: 'center', paddingTop: 50 },
  emptyText: { color: '#64748b', fontSize: 16 }
});
