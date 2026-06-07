import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const STAGES = [
  { stage: 1, label: 'Chuẩn bị & Khung xương', pct: 100, note: 'Đã hoàn thành lắp khung thạch cao và các phụ kiện', date: '24/06/2024', done: true, photos: ['Ảnh 1', 'Ảnh 2'] },
  { stage: 2, label: 'Ốp tấm & Hoàn thiện', pct: 60, note: 'Đang bả trét, chờ khô để sơn lớp 1', date: '26/06/2024', done: false, photos: ['Ảnh 3'] },
  { stage: 3, label: 'Sơn & Nghiệm thu', pct: 0, note: '', date: '', done: false, photos: [] },
];
const MSGS = [
  { from: 'Thợ', msg: 'Giai đoạn 2 đang tiến triển tốt, dự kiến hoàn thành đúng hạn', time: '26/06 14:00' },
  { from: 'Bạn', msg: 'OK, tôi sẽ kiểm tra vào cuối tuần', time: '26/06 15:30' },
];

export default function JobProgressScreen() {
  const nav = useNavigation<any>();
  const overall = Math.round(STAGES.reduce((s, st) => s + st.pct, 0) / 3);

  return (
    <View style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        {/* Header card */}
        <View style={styles.headerCard}>
          <View style={styles.workerRow}>
            <View style={styles.avatar}><Text style={styles.avatarTxt}>NT</Text></View>
            <View>
              <Text style={styles.workerName}>Nguyễn Văn Thợ</Text>
              <Text style={styles.jobTitle}>Trần thạch cao phòng khách 30m²</Text>
            </View>
          </View>
          <View style={styles.progressSection}>
            <View style={styles.progressCircle}><Text style={styles.progressNum}>{overall}%</Text></View>
            <View style={styles.progressInfo}>
              <Text style={styles.progressLabel}>Tổng tiến độ</Text>
              <View style={styles.progressBar}><View style={[styles.progressFill, { width: `${overall}%` as any }]} /></View>
              <View style={[styles.badge, { backgroundColor: '#fef3c7' }]}><Text style={[styles.badgeTxt, { color: '#d97706' }]}>⚒ Đang thi công</Text></View>
            </View>
          </View>
        </View>

        {/* Stages */}
        <Text style={styles.sectionTitle}>Tiến độ theo giai đoạn</Text>
        {STAGES.map((st, idx) => (
          <View key={st.stage} style={styles.stageCard}>
            <View style={styles.stageLeft}>
              <View style={[styles.stageCircle, st.done && styles.stageDone, st.pct > 0 && !st.done && styles.stageActive]}>
                <Text style={styles.stageCircleTxt}>{st.done ? '✓' : st.stage}</Text>
              </View>
              {idx < STAGES.length - 1 && <View style={[styles.connector, st.done && styles.connectorDone]} />}
            </View>
            <View style={styles.stageRight}>
              <Text style={[styles.stageName, !st.done && st.pct === 0 && { color: '#94a3b8' }]}>{st.label}</Text>
              {st.pct > 0 && <View style={styles.stagePctBar}><View style={[styles.stagePctFill, { width: `${st.pct}%` as any, backgroundColor: st.done ? '#10b981' : '#f59e0b' }]} /></View>}
              {st.pct > 0 && <Text style={styles.stagePctTxt}>{st.pct}% hoàn thành</Text>}
              {st.note ? <Text style={styles.stageNote}>{st.note}</Text> : null}
              {st.photos.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
                  {st.photos.map(p => <View key={p} style={styles.photoBox}><Text style={styles.photoTxt}>{p}</Text></View>)}
                </ScrollView>
              )}
              {st.date ? <Text style={styles.stageDate}>{st.date}</Text> : null}
            </View>
          </View>
        ))}

        {/* Messages preview */}
        <Text style={styles.sectionTitle}>Tin nhắn mới nhất</Text>
        <View style={styles.messagesCard}>
          {MSGS.map((m, i) => (
            <View key={i} style={[styles.msgRow, m.from === 'Bạn' && styles.msgRowRight]}>
              <View style={[styles.bubble, m.from === 'Bạn' ? styles.myBubble : styles.theirBubble]}>
                <Text style={[styles.bubbleTxt, m.from === 'Bạn' && { color: '#fff' }]}>{m.msg}</Text>
              </View>
              <Text style={styles.msgTime}>{m.time}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.chatBtn} onPress={() => nav.navigate('Chat', { screen: 'ChatDetail' })} activeOpacity={0.85}><Text style={styles.chatBtnTxt}>💬 Nhắn tin thợ</Text></TouchableOpacity>
        {overall >= 100 && <TouchableOpacity style={styles.confirmBtn} onPress={() => nav.navigate('ConfirmComplete')} activeOpacity={0.85}><Text style={styles.confirmBtnTxt}>✓ Xác nhận xong</Text></TouchableOpacity>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerCard: { backgroundColor: '#fff', borderRadius: 16, padding: 20, marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 8, elevation: 3 },
  workerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { fontSize: 18, fontWeight: '700', color: '#fff' },
  workerName: { fontSize: 15, fontWeight: '700', color: '#1e293b' },
  jobTitle: { fontSize: 12, color: '#64748b' },
  progressSection: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  progressCircle: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#ede9fe', alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: '#6366f1' },
  progressNum: { fontSize: 20, fontWeight: '800', color: '#6366f1' },
  progressInfo: { flex: 1, gap: 8 },
  progressLabel: { fontSize: 13, color: '#64748b' },
  progressBar: { height: 8, backgroundColor: '#e2e8f0', borderRadius: 4 },
  progressFill: { height: 8, backgroundColor: '#6366f1', borderRadius: 4 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, alignSelf: 'flex-start' },
  badgeTxt: { fontSize: 12, fontWeight: '600' },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#1e293b', marginBottom: 14 },
  stageCard: { flexDirection: 'row', marginBottom: 4, gap: 12 },
  stageLeft: { alignItems: 'center', width: 36 },
  stageCircle: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: '#e2e8f0', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  stageDone: { backgroundColor: '#10b981', borderColor: '#10b981' },
  stageActive: { borderColor: '#f59e0b', backgroundColor: '#fef3c7' },
  stageCircleTxt: { fontSize: 14, fontWeight: '700', color: '#fff' },
  connector: { width: 2, flex: 1, backgroundColor: '#e2e8f0', marginVertical: 4 },
  connectorDone: { backgroundColor: '#10b981' },
  stageRight: { flex: 1, paddingBottom: 20 },
  stageName: { fontSize: 15, fontWeight: '700', color: '#1e293b', marginBottom: 6 },
  stagePctBar: { height: 6, backgroundColor: '#e2e8f0', borderRadius: 3, marginBottom: 4 },
  stagePctFill: { height: 6, borderRadius: 3 },
  stagePctTxt: { fontSize: 12, color: '#64748b', marginBottom: 4 },
  stageNote: { fontSize: 13, color: '#374151', lineHeight: 19 },
  photoBox: { width: 60, height: 60, borderRadius: 8, backgroundColor: '#e2e8f0', alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  photoTxt: { fontSize: 10, color: '#94a3b8' },
  stageDate: { fontSize: 11, color: '#94a3b8', marginTop: 4 },
  messagesCard: { backgroundColor: '#fff', borderRadius: 14, padding: 14, gap: 10, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2, marginBottom: 20 },
  msgRow: { alignItems: 'flex-start' },
  msgRowRight: { alignItems: 'flex-end' },
  bubble: { maxWidth: '80%', borderRadius: 12, padding: 10 },
  myBubble: { backgroundColor: '#6366f1' },
  theirBubble: { backgroundColor: '#f1f5f9', borderWidth: 1, borderColor: '#e2e8f0' },
  bubbleTxt: { fontSize: 13, color: '#1e293b' },
  msgTime: { fontSize: 11, color: '#94a3b8', marginTop: 4 },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', flexDirection: 'row', padding: 16, gap: 12, borderTopWidth: 1, borderTopColor: '#e2e8f0', elevation: 10 },
  chatBtn: { flex: 1, borderWidth: 2, borderColor: '#6366f1', borderRadius: 24, paddingVertical: 14, alignItems: 'center' },
  chatBtnTxt: { color: '#6366f1', fontWeight: '700', fontSize: 14 },
  confirmBtn: { flex: 1, backgroundColor: '#10b981', borderRadius: 24, paddingVertical: 14, alignItems: 'center' },
  confirmBtnTxt: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
