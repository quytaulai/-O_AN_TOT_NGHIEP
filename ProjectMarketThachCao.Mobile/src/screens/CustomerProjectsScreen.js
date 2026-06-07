import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { PlusCircle, FileText, Clock, CheckCircle } from 'lucide-react-native';
import api from '../services/api';
import { useNavigation } from '@react-navigation/native';

export default function CustomerProjectsScreen() {
  const [activeTab, setActiveTab] = useState('requests');
  const [requests, setRequests] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();

  const fetchMyRequests = async () => {
    try {
      const response = await api.get('/marketplace/my-requests');
      setRequests(response.data.items || []);
    } catch (error) {
      console.error('Failed to fetch my requests:', error);
    }
  };

  const fetchMyProjects = async () => {
    try {
      const response = await api.get('/projects');
      setProjects(response.data.items || []);
    } catch (error) {
      console.error('Failed to fetch my projects:', error);
    }
  };

  const loadData = async () => {
    setLoading(true);
    await Promise.all([fetchMyRequests(), fetchMyProjects()]);
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadData();
    });
    return unsubscribe;
  }, [navigation]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case 1: return { color: '#3b82f6', text: 'Đang mở', icon: Clock };
      case 2: return { color: '#f59e0b', text: 'Đã báo giá', icon: FileText };
      case 3: return { color: '#10b981', text: 'Đang thi công', icon: Clock };
      case 4: return { color: '#059669', text: 'Hoàn thành', icon: CheckCircle };
      case 9: return { color: '#ef4444', text: 'Đã hủy', icon: CheckCircle };
      default: return { color: '#64748b', text: 'Không rõ', icon: FileText };
    }
  };

  const renderRequestItem = ({ item }) => {
    const statusConfig = getStatusConfig(item.status);
    const StatusIcon = statusConfig.icon;

    return (
      <TouchableOpacity 
        style={styles.card} 
        onPress={() => navigation.navigate('RequestQuotesScreen', { requestId: item.requestId, title: item.title })}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusConfig.color + '20' }]}>
            <StatusIcon size={12} color={statusConfig.color} />
            <Text style={[styles.statusText, { color: statusConfig.color }]}>{statusConfig.text}</Text>
          </View>
        </View>

        <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>

        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Khu vực</Text>
            <Text style={styles.detailValue}>{item.provinceCode || 'Chưa rõ'}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Ngân sách dự kiến</Text>
            <Text style={styles.detailValue}>
              {item.budget ? `${item.budget.toLocaleString()} VNĐ` : 'Thỏa thuận'}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderProjectItem = ({ item }) => {
    const statusConfig = item.status === 3 ? { color: '#10b981', text: 'Hoàn thành' } : { color: '#3b82f6', text: 'Đang thi công' };

    return (
      <TouchableOpacity 
        style={styles.card} 
        onPress={() => navigation.navigate('ProjectDetailScreen', { projectId: item.projectId })}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.title} numberOfLines={2}>{item.projectTitle || `Dự án thi công với Thợ ${item.contractorName || '...'}`}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusConfig.color + '20' }]}>
            <Text style={[styles.statusText, { color: statusConfig.color }]}>{statusConfig.text}</Text>
          </View>
        </View>
        
        <View style={styles.progressContainer}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Tiến độ</Text>
            <Text style={styles.progressValue}>{item.progressPercent}%</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${item.progressPercent}%` }]} />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.tabsContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'requests' && styles.activeTab]} 
          onPress={() => setActiveTab('requests')}
        >
          <Text style={[styles.tabText, activeTab === 'requests' && styles.activeTabText]}>Chờ báo giá</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'projects' && styles.activeTab]} 
          onPress={() => setActiveTab('projects')}
        >
          <Text style={[styles.tabText, activeTab === 'projects' && styles.activeTabText]}>Đang thi công</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#2563eb" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={activeTab === 'requests' ? requests : projects}
          keyExtractor={(item) => (activeTab === 'requests' ? item.requestId.toString() : item.projectId.toString())}
          renderItem={activeTab === 'requests' ? renderRequestItem : renderProjectItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2563eb']} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {activeTab === 'requests' ? 'Bạn chưa đăng dự án nào.' : 'Chưa có dự án nào đang thi công.'}
              </Text>
            </View>
          }
        />
      )}

      <TouchableOpacity 
        style={styles.fab}
        onPress={() => navigation.navigate('CreateRequest')}
      >
        <PlusCircle size={24} color="#fff" />
        <Text style={styles.fabText}>Đăng Dự Án</Text>
      </TouchableOpacity>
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
  desc: { fontSize: 14, color: '#475569', marginBottom: 15, lineHeight: 20 },
  detailsRow: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 12 },
  detailItem: { flex: 1 },
  detailLabel: { fontSize: 12, color: '#94a3b8', marginBottom: 2 },
  detailValue: { fontSize: 14, fontWeight: '600', color: '#334155' },
  emptyContainer: { alignItems: 'center', marginTop: 50 },
  emptyText: { color: '#64748b', fontSize: 14 },
  fab: { position: 'absolute', bottom: 20, right: 20, backgroundColor: '#2563eb', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 30, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, gap: 8 },
  fabText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  tabsContainer: { flexDirection: 'row', backgroundColor: '#fff', padding: 10, paddingHorizontal: 15, elevation: 2 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
  activeTab: { backgroundColor: '#eff6ff' },
  tabText: { fontSize: 14, fontWeight: '600', color: '#64748b' },
  activeTabText: { color: '#2563eb' },
  progressContainer: { marginTop: 10 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  progressLabel: { fontSize: 12, color: '#64748b' },
  progressValue: { fontSize: 12, color: '#2563eb', fontWeight: 'bold' },
  progressBarBg: { height: 6, backgroundColor: '#e2e8f0', borderRadius: 3, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: '#2563eb', borderRadius: 3 }
});

