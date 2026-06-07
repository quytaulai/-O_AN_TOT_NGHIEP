import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView, RefreshControl, Modal, TextInput, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as WebBrowser from 'expo-web-browser';
import { decodeJWT } from '../utils/jwt';
import { LogOut, Key, User, Wallet, ChevronRight } from 'lucide-react-native';

export default function ProfileScreen({ navigation }) {
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchProfileData = async () => {
    try {
      // Decode JWT for basic info
      const token = await AsyncStorage.getItem('token');
      if (token) {
        const payload = decodeJWT(token);
        setUserInfo({
          name: payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] || payload.name,
          email: payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] || payload.email,
          role: payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || payload.role
        });
      }
    } catch (error) {
      console.error('Failed to fetch profile data', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchProfileData();
    });
    return unsubscribe;
  }, [navigation]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProfileData();
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('refreshToken');
    navigation.replace('Login');
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2563eb']} />}
    >
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{userInfo?.name?.charAt(0) || 'U'}</Text>
        </View>
        <Text style={styles.name}>{userInfo?.name || 'Người dùng'}</Text>
        <Text style={styles.email}>{userInfo?.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{userInfo?.role === 'Customer' ? 'Khách Hàng' : 'Nhà Thầu'}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tài Chính</Text>
        
        <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('WalletScreen')}>
          <Wallet color="#2563eb" size={20} />
          <Text style={styles.menuText}>Ví Điện Tử & Lịch Sử</Text>
          <ChevronRight color="#94a3b8" size={20} />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Cài Đặt Tài Khoản</Text>
        
        <TouchableOpacity style={styles.menuItem}>
          <User color="#64748b" size={20} />
          <Text style={styles.menuText}>Cập nhật thông tin</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.menuItem}>
          <Key color="#64748b" size={20} />
          <Text style={styles.menuText}>Đổi mật khẩu</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.menuItem, { borderBottomWidth: 0 }]} onPress={handleLogout}>
          <LogOut color="#ef4444" size={20} />
          <Text style={[styles.menuText, { color: '#ef4444' }]}>Đăng xuất</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  header: { 
    backgroundColor: '#fff', 
    alignItems: 'center', 
    paddingVertical: 30,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0'
  },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#dbeafe', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  avatarText: { fontSize: 32, fontWeight: 'bold', color: '#2563eb' },
  name: { fontSize: 20, fontWeight: 'bold', color: '#0f172a', marginBottom: 5 },
  email: { fontSize: 14, color: '#64748b', marginBottom: 10 },
  roleBadge: { backgroundColor: '#fef3c7', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  roleText: { color: '#b45309', fontWeight: 'bold', fontSize: 12 },
  
  section: { padding: 15 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#334155', marginBottom: 10, marginLeft: 5 },
  
  menuItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderBottomWidth: 1, borderBottomColor: '#f1f5f9', gap: 12 },
  menuText: { fontSize: 16, color: '#334155', flex: 1 }
});
