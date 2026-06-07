import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { MessageSquare } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { decodeJWT } from '../utils/jwt';
import api from '../services/api';

export default function MessagesScreen({ navigation }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userRole, setUserRole] = useState(null);

  const fetchRoomsAndRole = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        const payload = decodeJWT(token);
        // Extract role from ASP.NET Core claims
        const role = payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
        setUserRole(role);
      }
      
      const response = await api.get('/chat/rooms');
      setRooms(response.data || []);
    } catch (error) {
      console.error('Failed to fetch rooms:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRoomsAndRole();
    // Refresh periodically
    const interval = setInterval(fetchRoomsAndRole, 10000);
    return () => clearInterval(interval);
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchRoomsAndRole();
  };

  const getOtherParticipantName = (room) => {
    return userRole === 'Customer' ? room.contractorName : room.customerName;
  };

  const renderItem = ({ item }) => {
    const otherName = getOtherParticipantName(item) || 'Không rõ';
    
    return (
      <TouchableOpacity 
        style={styles.roomItem}
        onPress={() => navigation.navigate('ChatRoom', { roomId: item.roomId, roomName: otherName })}
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{otherName.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.roomInfo}>
          <Text style={styles.roomName}>{otherName}</Text>
          <Text style={styles.requestTitle} numberOfLines={1}>
            {item.requestTitle || 'Dự án chung'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Đoạn chat</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#2563eb" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={rooms}
          keyExtractor={(item) => item.roomId}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2563eb']} />
          }
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <MessageSquare size={48} color="#cbd5e1" style={{ marginBottom: 15 }} />
              <Text style={styles.emptyText}>Bạn chưa có cuộc trò chuyện nào</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },
  header: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9'
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0f172a'
  },
  listContent: {
    padding: 10
  },
  roomItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 5,
    backgroundColor: '#fff'
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2563eb'
  },
  roomInfo: {
    flex: 1,
    justifyContent: 'center'
  },
  roomName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4
  },
  requestTitle: {
    fontSize: 14,
    color: '#64748b'
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80
  },
  emptyText: {
    color: '#64748b',
    fontSize: 16
  }
});
