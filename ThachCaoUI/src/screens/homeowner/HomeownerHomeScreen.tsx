import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';

const ACTIVE_JOBS = [
  { id: '1', title: 'Trần thạch cao phòng khách', worker: 'Nguyễn Văn Thợ', progress: 60, status: 'Đang thi công' },
  { id: '2', title: 'Vách ngăn phòng ngủ', worker: 'Trần Minh Tuấn', progress: 30, status: 'Đang thi công' },
];
const TOP_WORKERS = [
  { id: 'w1', initials: 'NT', name: 'Nguyễn Thợ', rating: 4.9, jobs: 52, skill: 'Trần thạch cao' },
  { id: 'w2', initials: 'TM', name: 'Trần Minh', rating: 4.7, jobs: 38, skill: 'Vách ngăn' },
  { id: 'w3', initials: 'LV', name: 'Lê Văn', rating: 4.8, jobs: 45, skill: 'Phào chỉ' },
];

export default function HomeownerHomeScreen() {
  const nav = useNavigation<any>();
  const { user } = useAuth();
  const firstName = user?.name?.split(' ').pop() ?? 'bạn';

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.avatarRow}>
          <View style={styles.avatar}><Text style={styles.avatarTxt}>{(user?.name ?? 'U')[0]}</Text></View>
          <View>
            <Text style={styles.greeting}>Xin chào, {firstName}! 👋</Text>
            <Text style={styles.subGreeting}>Hôm nay bạn cần thợ không?</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => nav.navigate('Thông báo')}>
          <Text style={styles.bellIcon}>🔔</Text>
        </TouchableOpacity>
      </View>

      {/* Banner */}
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Cần thợ thạch cao? 🔨</Text>
        <Text style={styles.bannerSub}>Đăng việc ngay – nhận báo giá trong 1 giờ!</Text>
        <TouchableOpacity style={styles.bannerBtn} onPress={() => nav.navigate('Việc làm', { screen: 'PostJob' })} activeOpacity={0.85}>
          <Text style={styles.bannerBtnTxt}>Đăng việc ngay</Text>
        </TouchableOpacity>
      </View>

      {/* Quick actions */}
      <View style={styles.quickRow}>
        {[{ icon: '📋', label: 'Đăng việc', screen: () => nav.navigate('Việc làm', { screen: 'PostJob' }) },
          { icon: '📊', label: 'Lịch sử', screen: () => nav.navigate('Việc làm', { screen: 'MyJobs' }) },
          { icon: '💬', label: 'Tin nhắn', screen: () => nav.navigate('Chat', { screen: 'ChatList' }) }]
          .map(a => (
          <TouchableOpacity key={a.label} style={styles.quickBtn} onPress={a.screen} activeOpacity={0.8}>
            <Text style={styles.quickIcon}>{a.icon}</Text>
            <Text style={styles.quickLabel}>{a.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Active jobs */}
      <View style={styles.section}>
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Việc đang thực hiện</Text>
          <TouchableOpacity onPress={() => nav.navigate('Việc làm')}><Text style={styles.seeAll}>Xem tất cả →</Text></TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {ACTIVE_JOBS.map(j => (
            <TouchableOpacity key={j.id} style={styles.activeCard} onPress={() => nav.navigate('Việc làm', { screen: 'JobProgress' })} activeOpacity={0.85}>
              <Text style={styles.activeTitle} numberOfLines={2}>{j.title}</Text>
              <Text style={styles.workerName}>🔨 {j.worker}</Text>
              <View style={styles.progressBar}><View style={[styles.progressFill, { width: `${j.progress}%` as any }]} /></View>
              <Text style={styles.progressTxt}>{j.progress}% hoàn thành</Text>
              <View style={styles.statusBadge}><Text style={styles.statusTxt}>{j.status}</Text></View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Top workers */}
      <View style={[styles.section, { marginBottom: 32 }]}>
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Thợ nổi bật ⭐</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {TOP_WORKERS.map(w => (
            <View key={w.id} style={styles.workerCard}>
              <View style={styles.workerAvatar}><Text style={styles.workerInitials}>{w.initials}</Text></View>
              <Text style={styles.workerName2}>{w.name}</Text>
              <Text style={styles.workerRating}>⭐ {w.rating}</Text>
              <Text style={styles.workerJobs}>{w.jobs} việc</Text>
              <View style={styles.skillPill}><Text style={styles.skillTxt}>{w.skill}</Text></View>
            </View>
          ))}
        </ScrollView>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 54, paddingBottom: 16 },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { fontSize: 18, fontWeight: '700', color: '#fff' },
  greeting: { fontSize: 17, fontWeight: '700', color: '#1e293b' },
  subGreeting: { fontSize: 13, color: '#64748b' },
  bellIcon: { fontSize: 22 },
  banner: { backgroundColor: '#6366f1', marginHorizontal: 20, borderRadius: 16, padding: 20, marginBottom: 20, shadowColor: '#6366f1', shadowOpacity: 0.35, shadowRadius: 10, elevation: 6 },
  bannerTitle: { fontSize: 20, fontWeight: '800', color: '#fff', marginBottom: 6 },
  bannerSub: { fontSize: 13, color: 'rgba(255,255,255,0.85)', marginBottom: 16, lineHeight: 20 },
  bannerBtn: { backgroundColor: '#fff', borderRadius: 20, paddingVertical: 10, paddingHorizontal: 20, alignSelf: 'flex-start' },
  bannerBtnTxt: { color: '#6366f1', fontWeight: '700', fontSize: 14 },
  quickRow: { flexDirection: 'row', marginHorizontal: 20, gap: 12, marginBottom: 24 },
  quickBtn: { flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 16, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  quickIcon: { fontSize: 24, marginBottom: 6 },
  quickLabel: { fontSize: 12, fontWeight: '600', color: '#374151' },
  section: { paddingHorizontal: 20, marginBottom: 24 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#1e293b' },
  seeAll: { fontSize: 13, color: '#6366f1', fontWeight: '500' },
  activeCard: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginRight: 12, width: 220, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  activeTitle: { fontSize: 14, fontWeight: '700', color: '#1e293b', marginBottom: 6 },
  workerName: { fontSize: 12, color: '#64748b', marginBottom: 10 },
  progressBar: { height: 6, backgroundColor: '#e2e8f0', borderRadius: 3, marginBottom: 4 },
  progressFill: { height: 6, backgroundColor: '#10b981', borderRadius: 3 },
  progressTxt: { fontSize: 11, color: '#64748b', marginBottom: 8 },
  statusBadge: { backgroundColor: '#fef3c7', borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' },
  statusTxt: { fontSize: 11, color: '#d97706', fontWeight: '600' },
  workerCard: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginRight: 12, width: 140, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  workerAvatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  workerInitials: { fontSize: 20, fontWeight: '700', color: '#fff' },
  workerName2: { fontSize: 13, fontWeight: '700', color: '#1e293b', marginBottom: 4 },
  workerRating: { fontSize: 13, color: '#f59e0b', fontWeight: '600' },
  workerJobs: { fontSize: 11, color: '#64748b', marginBottom: 8 },
  skillPill: { backgroundColor: '#ede9fe', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  skillTxt: { fontSize: 10, color: '#6366f1', fontWeight: '600' },
});
