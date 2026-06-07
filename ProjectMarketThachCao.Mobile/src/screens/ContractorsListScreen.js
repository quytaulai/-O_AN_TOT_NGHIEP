import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { MapPin, Star, Phone } from 'lucide-react-native';
import api from '../services/api';

export default function ContractorsListScreen() {
  const [contractors, setContractors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchContractors = async () => {
    try {
      const response = await api.get('/public/home/contractors');
      setContractors(response.data.items || []);
    } catch (error) {
      console.error('Failed to fetch contractors:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchContractors();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchContractors();
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.card}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.companyName?.charAt(0) || 'T'}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{item.companyName || 'Nhà thầu vô danh'}</Text>
          <View style={styles.row}>
            <MapPin size={14} color="#64748b" />
            <Text style={styles.location}>{item.provinceCode || 'Chưa cập nhật'}</Text>
          </View>
        </View>
        <View style={styles.ratingBadge}>
          <Star size={12} color="#f59e0b" fill="#f59e0b" />
          <Text style={styles.ratingText}>4.5</Text>
        </View>
      </View>
      <Text style={styles.desc} numberOfLines={2}>
        {item.description || 'Chưa có giới thiệu về nhà thầu này.'}
      </Text>
      <View style={styles.footer}>
        <TouchableOpacity style={styles.contactBtn}>
          <Phone size={16} color="#fff" />
          <Text style={styles.contactText}>Liên hệ ngay</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator size="large" color="#2563eb" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={contractors}
          keyExtractor={(item) => item.contractorId.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2563eb']} />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9'
  },
  listContent: {
    padding: 15
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#dbeafe',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2563eb'
  },
  info: {
    flex: 1
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  location: {
    fontSize: 13,
    color: '#64748b'
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4
  },
  ratingText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#b45309'
  },
  desc: {
    color: '#475569',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 15
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 12
  },
  contactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2563eb',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6
  },
  contactText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14
  }
});
