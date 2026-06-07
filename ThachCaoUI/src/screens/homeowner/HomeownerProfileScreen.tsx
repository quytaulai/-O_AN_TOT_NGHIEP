import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { useAuth } from '../../context/AuthContext';

const MENU_SECTIONS = [
  { title: 'Tài khoản', items: [{ icon: '📍', label: 'Địa chỉ đã lưu' }, { icon: '📊', label: 'Lịch sử giao dịch' }, { icon: '🔑', label: 'Đổi mật khẩu' }] },
  { title: 'Hỗ trợ', items: [{ icon: '🆘', label: 'Trung tâm hỗ trợ' }, { icon: '📄', label: 'Điều khoản dịch vụ' }, { icon: '🔒', label: 'Chính sách bảo mật' }] },
];

export default function HomeownerProfileScreen() {
  const { user, logout } = useAuth();
  const [notif, setNotif] = useState(true);
  const initials = user?.name?.split(' ').map(w => w[0]).slice(-2).join('') ?? 'U';

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.avatar}><Text style={styles.avatarTxt}>{initials}</Text></View>
        <Text style={styles.name}>{user?.name ?? 'Người dùng'}</Text>
        <Text style={styles.phone}>{user?.phone ?? ''}</Text>
        <Text style={styles.email}>{user?.email ?? ''}</Text>
        <TouchableOpacity style={styles.editBtn}><Text style={styles.editBtnTxt}>✏️ Chỉnh sửa hồ sơ</Text></TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <Stat val="5" label="Việc đã đăng" color="#6366f1" />
        <Stat val="3" label="Hoàn thành" color="#10b981" />
        <Stat val="⭐ 4.8" label="Đánh giá" color="#f59e0b" />
      </View>

      {/* Menu */}
      {MENU_SECTIONS.map(section => (
        <View key={section.title} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          <View style={styles.menuCard}>
            {section.items.map((item, i) => (
              <TouchableOpacity key={item.label} style={[styles.menuItem, i < section.items.length - 1 && styles.menuBorder]} activeOpacity={0.7}>
                <Text style={styles.menuIcon}>{item.icon}</Text>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Text style={styles.menuArrow}>›</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      {/* Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Cài đặt</Text>
        <View style={styles.menuCard}>
          <View style={[styles.menuItem, styles.menuBorder]}>
            <Text style={styles.menuIcon}>🔔</Text>
            <Text style={[styles.menuLabel, { flex: 1 }]}>Thông báo</Text>
            <Switch value={notif} onValueChange={setNotif} trackColor={{ true: '#6366f1' }} />
          </View>
          <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
            <Text style={styles.menuIcon}>🌐</Text>
            <Text style={[styles.menuLabel, { flex: 1 }]}>Ngôn ngữ</Text>
            <Text style={styles.menuVal}>Tiếng Việt</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={() => Alert.alert('Đăng xuất', 'Bạn có chắc muốn đăng xuất?', [{ text: 'Huỷ' }, { text: 'Đăng xuất', style: 'destructive', onPress: logout }])} activeOpacity={0.85}>
        <Text style={styles.logoutTxt}>🚪 Đăng xuất</Text>
      </TouchableOpacity>

      <Text style={styles.version}>ThachCao Pro v1.0.0</Text>
    </ScrollView>
  );
}

function Stat({ val, label, color }: any) {
  return <View style={styles.statItem}><Text style={[styles.statVal, { color }]}>{val}</Text><Text style={styles.statLabel}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { backgroundColor: '#6366f1', alignItems: 'center', paddingTop: 60, paddingBottom: 28, paddingHorizontal: 20 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center', marginBottom: 12, borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)' },
  avatarTxt: { fontSize: 28, fontWeight: '800', color: '#fff' },
  name: { fontSize: 20, fontWeight: '800', color: '#fff' },
  phone: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginTop: 4 },
  email: { color: 'rgba(255,255,255,0.6)', fontSize: 13 },
  editBtn: { marginTop: 12, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  editBtnTxt: { color: '#fff', fontSize: 13, fontWeight: '600' },
  statsRow: { flexDirection: 'row', backgroundColor: '#fff', marginHorizontal: 20, marginTop: -20, borderRadius: 14, padding: 16, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8, elevation: 4, justifyContent: 'space-around' },
  statItem: { alignItems: 'center' },
  statVal: { fontSize: 18, fontWeight: '800', marginBottom: 4 },
  statLabel: { fontSize: 11, color: '#64748b' },
  section: { paddingHorizontal: 20, marginTop: 20 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#64748b', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  menuCard: { backgroundColor: '#fff', borderRadius: 14, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 15, gap: 14 },
  menuBorder: { borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  menuIcon: { fontSize: 18 },
  menuLabel: { fontSize: 15, color: '#1e293b', fontWeight: '500' },
  menuVal: { fontSize: 14, color: '#64748b' },
  menuArrow: { fontSize: 20, color: '#94a3b8' },
  logoutBtn: { marginHorizontal: 20, marginTop: 24, borderWidth: 2, borderColor: '#ef4444', borderRadius: 24, paddingVertical: 14, alignItems: 'center' },
  logoutTxt: { color: '#ef4444', fontWeight: '700', fontSize: 15 },
  version: { textAlign: 'center', color: '#94a3b8', fontSize: 12, marginTop: 16 },
});
