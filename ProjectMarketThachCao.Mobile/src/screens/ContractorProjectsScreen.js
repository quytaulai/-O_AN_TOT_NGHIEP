import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { Briefcase, MapPin, Calendar, Clock, CheckCircle } from 'lucide-react-native';
import api from '../services/api';
import { useNavigation } from '@react-navigation/native';

export default function ContractorProjectsScreen() {
  const [activeTab, setActiveTab] = useState('projects'); // 'projects' | 'pending'
  const [projects, setProjects] = useState([]);
  const [pendingQuotes, setPendingQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isCreatingContract, setIsCreatingContract] = useState(false);
  const navigation = useNavigation();

  const fetchData = async () => {
    try {
      const [projectsRes, quotesRes] = await Promise.all([
        api.get('/projects'),
        api.get('/marketplace/quotes/my-quotes')
      ]);
      setProjects(projectsRes.data.items || []);
      
      const quotes = quotesRes.data || [];
      const pending = quotes.filter(q => q.status === 2 && !q.hasContract);
      setPendingQuotes(pending);
    } catch (error) {
      console.error('Failed to fetch contractor projects:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchData();
    });
    return unsubscribe;
  }, [navigation]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleCreateContract = (quoteId) => {
    Alert.alert(
      "Lên Hợp Đồng",
      "Bạn có chắc chắn muốn lên hợp đồng cho dự án này? Khách hàng sẽ nhận được yêu cầu ký và đặt cọc 40%.",
      [
        { text: "Hủy", style: "cancel" },
        { 
          text: "Đồng ý", 
          onPress: async () => {
            setIsCreatingContract(true);
            try {
              await api.post('/project-management/contracts', { quoteId });
              Alert.alert('Thành công', 'Đã tạo hợp đồng và gửi cho khách hàng.');
              fetchData();
              setActiveTab('projects');
            } catch (err) {
              Alert.alert('Lỗi', err.response?.data || 'Có lỗi xảy ra.');
            } finally {
              setIsCreatingContract(false);
            }
          }
        }
      ]
    );
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case 1: return { color: '#f59e0b', text: 'Chờ xác nhận', icon: Clock };
      case 2: return { color: '#3b82f6', text: 'Đang thi công', icon: Briefcase };
      case 3: return { color: '#10b981', text: 'Chờ nghiệm thu', icon: CheckCircle };
      case 4: return { color: '#059669', text: 'Hoàn thành', icon: CheckCircle };
      case 9: return { color: '#ef4444', text: 'Đã hủy', icon: CheckCircle };
      default: return { color: '#64748b', text: 'Không rõ', icon: Briefcase };
    }
  };

  const renderItem = ({ item }) => {
    const statusConfig = getStatusConfig(item.status);
    const StatusIcon = statusConfig.icon;
    const requestTitle = item.contract?.quote?.customerRequest?.title || 'Dự án không có tiêu đề';
    const customerName = item.customer?.user?.fullName || 'Khách hàng';

    return (
      <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('ProjectDetailScreen', { projectId: item.projectId })}>
        <View style={styles.cardHeader}>
          <Text style={styles.title} numberOfLines={1}>{requestTitle}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusConfig.color + '20' }]}>
            <StatusIcon size={12} color={statusConfig.color} />
            <Text style={[styles.statusText, { color: statusConfig.color }]}>{statusConfig.text}</Text>
          </View>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Chủ nhà: </Text>
          <Text style={styles.value}>{customerName}</Text>
        </View>

        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Giá trị hợp đồng</Text>
            <Text style={styles.detailValue}>
              {item.contract?.totalValue ? `${item.contract.totalValue.toLocaleString()} VNĐ` : 'Chưa rõ'}
            </Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Ngày bắt đầu</Text>
            <Text style={styles.detailValue}>
              {item.startDate ? new Date(item.startDate).toLocaleDateString('vi-VN') : 'Chưa cập nhật'}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderPendingItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.title} numberOfLines={2}>{item.requestTitle}</Text>
        <View style={[styles.statusBadge, { backgroundColor: '#10b98120' }]}>
          <Text style={[styles.statusText, { color: '#10b981' }]}>Khách đã chọn</Text>
        </View>
      </View>

      <View style={styles.detailsRow}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Tổng báo giá</Text>
          <Text style={[styles.detailValue, { color: '#10b981' }]}>
            {new Intl.NumberFormat('vi-VN').format(item.totalAmount)} VNĐ
          </Text>
        </View>
      </View>

      <TouchableOpacity 
        style={styles.actionBtn}
        onPress={() => handleCreateContract(item.quoteId)}
        disabled={isCreatingContract}
      >
        <Text style={styles.actionBtnText}>Lên Hợp Đồng Ngay</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.tabsContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'projects' && styles.activeTab]} 
          onPress={() => setActiveTab('projects')}
        >
          <Text style={[styles.tabText, activeTab === 'projects' && styles.activeTabText]}>Dự án thi công</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'pending' && styles.activeTab]} 
          onPress={() => setActiveTab('pending')}
        >
          {pendingQuotes.length > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{pendingQuotes.length}</Text></View>}
          <Text style={[styles.tabText, activeTab === 'pending' && styles.activeTabText]}>Chờ lên HĐ</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#2563eb" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={activeTab === 'projects' ? projects : pendingQuotes}
          keyExtractor={(item) => activeTab === 'projects' ? item.projectId.toString() : item.quoteId.toString()}
          renderItem={activeTab === 'projects' ? renderItem : renderPendingItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2563eb']} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {activeTab === 'projects' ? 'Bạn chưa có dự án nào đang thi công.' : 'Không có báo giá nào chờ lên hợp đồng.'}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  listContent: { padding: 15, paddingBottom: 80 },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 15, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 },
  title: { fontSize: 16, fontWeight: 'bold', color: '#1e293b', flex: 1, marginRight: 10 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, gap: 4 },
  statusText: { fontSize: 12, fontWeight: 'bold' },
  row: { flexDirection: 'row', marginBottom: 15 },
  label: { fontSize: 14, color: '#64748b' },
  value: { fontSize: 14, fontWeight: '600', color: '#334155' },
  detailsRow: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 12 },
  detailItem: { flex: 1 },
  detailLabel: { fontSize: 12, color: '#94a3b8', marginBottom: 2 },
  detailValue: { fontSize: 14, fontWeight: '600', color: '#2563eb' },
  emptyContainer: { alignItems: 'center', marginTop: 50 },
  emptyText: { color: '#64748b', fontSize: 14 },
  tabsContainer: { flexDirection: 'row', backgroundColor: '#fff', padding: 10, paddingHorizontal: 15, elevation: 2 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8, flexDirection: 'row', justifyContent: 'center', gap: 5 },
  activeTab: { backgroundColor: '#eff6ff' },
  tabText: { fontSize: 14, fontWeight: '600', color: '#64748b' },
  activeTabText: { color: '#2563eb' },
  badge: { backgroundColor: '#ef4444', borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  actionBtn: { backgroundColor: '#2563eb', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 15 },
  actionBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 }
});

