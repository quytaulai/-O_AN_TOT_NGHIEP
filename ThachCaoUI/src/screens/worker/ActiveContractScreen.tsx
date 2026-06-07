import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const fmt = (n: number) => n.toLocaleString('vi-VN') + ' ₫';

export default function ActiveContractScreen() {
  const nav = useNavigation<any>();
  const daysLeft = 3;
  return (
    <View style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        {/* Status */}
        <View style={styles.statusRow}>
          <View style={styles.statusBadge}><Text style={styles.statusTxt}>⚒ Đang thực hiện</Text></View>
          <Text style={styles.contractId}>HD-20240622-001</Text>
        </View>

        {/* Escrow */}
        <View style={styles.escrow}><Text style={styles.escrowIcon}>🛡️</Text><Text style={styles.escrowTxt}>Tiền trong Escrow – nhận sau khi chủ nhà xác nhận hoàn thành</Text></View>

        {/* Homeowner */}
        <Card title="Thông tin chủ nhà">
          <View style={styles.ownerRow}>
            <View style={styles.avatar}><Text style={styles.avatarTxt}>TB</Text></View>
            <View>
              <Text style={styles.ownerName}>Trần Thị B</Text>
              <Text style={styles.ownerPhone}>📞 090*****67</Text>
            </View>
          </View>
        </Card>

        {/* Job info */}
        <Card title="Thông tin công việc">
          <Row label="Công việc" val="Trần thạch cao phòng khách 30m²" />
          <Row label="Địa chỉ" val="123 Lê Lợi, Q.1, TP.HCM" />
          <Row label="Loại việc" val="Trần thạch cao" />
          <Row label="Hạn hoàn thành" val="27/06/2024" valColor={daysLeft <= 3 ? '#ef4444' : '#1e293b'} />
        </Card>

        {/* Payment */}
        <Card title="Thanh toán Escrow">
          <Row label="Tổng hợp đồng" val={fmt(4500000)} bold />
          <Row label="Phí sàn (5%)" val={'-' + fmt(225000)} valColor="#ef4444" />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Bạn sẽ nhận</Text>
            <Text style={styles.totalVal}>{fmt(4275000)}</Text>
          </View>
        </Card>

        {/* Progress */}
        <Card title="Tiến độ tổng thể">
          <View style={styles.progressRow}>
            {[{ n: 1, pct: 100, done: true }, { n: 2, pct: 60, done: false }, { n: 3, pct: 0, done: false }].map((s, i, arr) => (
              <View key={s.n} style={styles.progressStep}>
                <View style={[styles.stepCircle, s.done && styles.stepDone, s.pct > 0 && !s.done && styles.stepActive]}>
                  <Text style={styles.stepTxt}>{s.done ? '✓' : s.n}</Text>
                </View>
                {i < arr.length - 1 && <View style={[styles.stepLine, s.done && styles.stepLineDone]} />}
              </View>
            ))}
          </View>
          <Text style={styles.progressLabel}>53% hoàn thành</Text>
          <View style={styles.progressBar}><View style={[styles.progressFill, { width: '53%' }]} /></View>
        </Card>

        {daysLeft <= 3 && (
          <View style={styles.deadline}><Text>⚠️</Text><Text style={styles.deadlineTxt}>Còn {daysLeft} ngày đến hạn. Hãy hoàn thành đúng tiến độ!</Text></View>
        )}
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.updateBtn} onPress={() => nav.navigate('UpdateProgress')} activeOpacity={0.85}><Text style={styles.updateBtnTxt}>📸 Cập nhật tiến độ</Text></TouchableOpacity>
        <TouchableOpacity style={styles.chatBtn} onPress={() => nav.navigate('Hồ sơ', { screen: 'ChatList' })} activeOpacity={0.85}><Text style={styles.chatBtnTxt}>💬 Nhắn tin</Text></TouchableOpacity>
      </View>
    </View>
  );
}

function Card({ title, children }: any) {
  return <View style={styles.card}><Text style={styles.cardTitle}>{title}</Text>{children}</View>;
}
function Row({ label, val, bold, valColor }: any) {
  return <View style={styles.row}><Text style={styles.rowLabel}>{label}</Text><Text style={[styles.rowVal, bold && { fontWeight: '700', color: '#1e293b' }, valColor && { color: valColor }]}>{val}</Text></View>;
}

const styles = StyleSheet.create({
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  statusBadge: { backgroundColor: '#fef3c7', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6 },
  statusTxt: { color: '#d97706', fontWeight: '700', fontSize: 14 },
  contractId: { fontSize: 13, color: '#6366f1', fontWeight: '600' },
  escrow: { flexDirection: 'row', backgroundColor: '#d1fae5', borderRadius: 12, padding: 12, gap: 10, marginBottom: 16, alignItems: 'flex-start' },
  escrowIcon: { fontSize: 20 },
  escrowTxt: { flex: 1, fontSize: 13, color: '#065f46', fontWeight: '500' },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 14, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#1e293b', marginBottom: 12 },
  ownerRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { fontSize: 18, fontWeight: '700', color: '#fff' },
  ownerName: { fontSize: 15, fontWeight: '700', color: '#1e293b' },
  ownerPhone: { fontSize: 13, color: '#64748b', marginTop: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  rowLabel: { fontSize: 13, color: '#64748b' },
  rowVal: { fontSize: 13, color: '#374151', flex: 1, textAlign: 'right' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 12, marginTop: 4 },
  totalLabel: { fontSize: 15, fontWeight: '700', color: '#1e293b' },
  totalVal: { fontSize: 20, fontWeight: '900', color: '#10b981' },
  progressRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  progressStep: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  stepCircle: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: '#e2e8f0', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  stepDone: { backgroundColor: '#10b981', borderColor: '#10b981' },
  stepActive: { borderColor: '#f59e0b', backgroundColor: '#fef3c7' },
  stepTxt: { fontSize: 13, fontWeight: '700', color: '#fff' },
  stepLine: { flex: 1, height: 2, backgroundColor: '#e2e8f0' },
  stepLineDone: { backgroundColor: '#10b981' },
  progressLabel: { fontSize: 13, color: '#64748b', marginBottom: 6 },
  progressBar: { height: 8, backgroundColor: '#e2e8f0', borderRadius: 4 },
  progressFill: { height: 8, backgroundColor: '#10b981', borderRadius: 4 },
  deadline: { flexDirection: 'row', gap: 8, backgroundColor: '#fff7ed', borderRadius: 12, padding: 14, marginBottom: 14, borderLeftWidth: 4, borderLeftColor: '#f59e0b' },
  deadlineTxt: { flex: 1, fontSize: 13, color: '#92400e', fontWeight: '500' },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', flexDirection: 'row', padding: 16, gap: 12, borderTopWidth: 1, borderTopColor: '#e2e8f0', elevation: 10 },
  updateBtn: { flex: 2, backgroundColor: '#6366f1', borderRadius: 24, paddingVertical: 14, alignItems: 'center' },
  updateBtnTxt: { color: '#fff', fontWeight: '700', fontSize: 14 },
  chatBtn: { flex: 1, borderWidth: 2, borderColor: '#6366f1', borderRadius: 24, paddingVertical: 14, alignItems: 'center' },
  chatBtnTxt: { color: '#6366f1', fontWeight: '700', fontSize: 14 },
});
