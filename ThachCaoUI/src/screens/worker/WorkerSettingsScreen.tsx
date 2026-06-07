import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { useAuth } from '../../context/AuthContext';

export default function WorkerSettingsScreen() {
  const { logout } = useAuth();
  const [notif, setNotif] = useState(true);
  const [newJobs, setNewJobs] = useState(true);
  const [bids, setBids] = useState(true);
  const [earnings, setEarnings] = useState(true);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      {/* Notifications */}
      <Text style={styles.sectionTitle}>Thông báo</Text>
      <View style={styles.card}>
        <SwitchRow label="Tất cả thông báo" val={notif} onChange={setNotif} icon="🔔" />
        <SwitchRow label="Việc làm mới gần bạn" val={newJobs} onChange={setNewJobs} icon="📋" />
        <SwitchRow label="Cập nhật báo giá" val={bids} onChange={setBids} icon="💼" />
        <SwitchRow label="Thu nhập & rút tiền" val={earnings} onChange={setEarnings} icon="💰" last />
      </View>

      {/* Account */}
      <Text style={styles.sectionTitle}>Tài khoản</Text>
      <View style={styles.card}>
        <MenuRow icon="🔑" label="Đổi mật khẩu" />
        <MenuRow icon="🏦" label="Quản lý tài khoản ngân hàng" />
        <MenuRow icon="🌐" label="Ngôn ngữ" val="Tiếng Việt" last />
      </View>

      {/* Support */}
      <Text style={styles.sectionTitle}>Hỗ trợ</Text>
      <View style={styles.card}>
        <MenuRow icon="🆘" label="Trung tâm hỗ trợ" />
        <MenuRow icon="📄" label="Điều khoản dịch vụ & Phí sàn" />
        <MenuRow icon="🔒" label="Chính sách bảo mật" last />
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={() => Alert.alert('Đăng xuất', 'Bạn có chắc muốn đăng xuất?', [{ text: 'Huỷ' }, { text: 'Đăng xuất', style: 'destructive', onPress: logout }])} activeOpacity={0.85}>
        <Text style={styles.logoutTxt}>🚪 Đăng xuất</Text>
      </TouchableOpacity>

      <Text style={styles.version}>ThachCao Pro v1.0.0 – Bản dành cho Thợ</Text>
    </ScrollView>
  );
}

function SwitchRow({ label, val, onChange, icon, last }: any) {
  return (
    <View style={[styles.row, !last && styles.rowBorder]}>
      <Text style={styles.rowIcon}>{icon}</Text>
      <Text style={[styles.rowLabel, { flex: 1 }]}>{label}</Text>
      <Switch value={val} onValueChange={onChange} trackColor={{ true: '#6366f1' }} />
    </View>
  );
}
function MenuRow({ icon, label, val, last }: any) {
  return (
    <TouchableOpacity style={[styles.row, !last && styles.rowBorder]} activeOpacity={0.7}>
      <Text style={styles.rowIcon}>{icon}</Text>
      <Text style={[styles.rowLabel, { flex: 1 }]}>{label}</Text>
      {val && <Text style={styles.rowVal}>{val}</Text>}
      <Text style={styles.rowArrow}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#64748b', marginBottom: 10, marginTop: 20, textTransform: 'uppercase', letterSpacing: 0.5 },
  card: { backgroundColor: '#fff', borderRadius: 14, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 15, gap: 14 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  rowIcon: { fontSize: 18 },
  rowLabel: { fontSize: 15, color: '#1e293b', fontWeight: '500' },
  rowVal: { fontSize: 14, color: '#64748b' },
  rowArrow: { fontSize: 20, color: '#94a3b8' },
  logoutBtn: { marginTop: 24, borderWidth: 2, borderColor: '#ef4444', borderRadius: 24, paddingVertical: 14, alignItems: 'center' },
  logoutTxt: { color: '#ef4444', fontWeight: '700', fontSize: 15 },
  version: { textAlign: 'center', color: '#94a3b8', fontSize: 12, marginTop: 16 },
});
