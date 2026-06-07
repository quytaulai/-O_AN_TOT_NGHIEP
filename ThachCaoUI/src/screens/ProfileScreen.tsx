// src/screens/ProfileScreen.tsx
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';

export default function ProfileScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.avatarWrapper}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>NV</Text>
        </View>
        <Text style={styles.name}>Nguyễn Văn Nhân Viên</Text>
        <Text style={styles.role}>Nhân viên kho</Text>
      </View>

      <View style={styles.infoCard}>
        <InfoRow label="Email" value="nhanvien@thachcao.vn" />
        <InfoRow label="Điện thoại" value="0901 234 567" />
        <InfoRow label="Ca làm việc" value="08:00 – 17:00" />
        <InfoRow label="Phòng ban" value="Kho vật liệu" />
      </View>

      <TouchableOpacity style={styles.logoutBtn}>
        <Text style={styles.logoutText}>Đăng xuất</Text>
      </TouchableOpacity>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', padding: 20 },
  avatarWrapper: { alignItems: 'center', marginBottom: 28 },
  avatar: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center',
    shadowColor: '#6366f1', shadowOpacity: 0.4, shadowRadius: 10, elevation: 6,
  },
  avatarText: { fontSize: 30, fontWeight: '700', color: '#fff' },
  name: { fontSize: 20, fontWeight: '700', color: '#1e293b', marginTop: 12 },
  role: { fontSize: 14, color: '#64748b', marginTop: 4 },
  infoCard: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
    marginBottom: 24,
  },
  row: {
    flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: '#f1f5f9',
  },
  label: { fontSize: 14, color: '#94a3b8', fontWeight: '500' },
  value: { fontSize: 14, color: '#1e293b', fontWeight: '600' },
  logoutBtn: {
    backgroundColor: '#fee2e2', padding: 14, borderRadius: 12, alignItems: 'center',
  },
  logoutText: { color: '#dc2626', fontSize: 16, fontWeight: '700' },
});
