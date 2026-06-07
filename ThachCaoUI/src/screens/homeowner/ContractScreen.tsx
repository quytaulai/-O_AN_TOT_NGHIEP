import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const fmt = (n: number) => n.toLocaleString('vi-VN') + ' ₫';
const CONTRACT = { id: 'HD-20240622-001', homeownerName: 'Trần Thị B', workerName: 'Nguyễn Văn Thợ', jobTitle: 'Trần thạch cao phòng khách 30m²', jobType: 'Trần thạch cao', area: 30, address: '123 Lê Lợi, Q.1, TP.HCM', deadline: '27/06/2024', price: 4500000, platformFee: 225000, workerReceives: 4275000, createdAt: '22/06/2024' };

export default function ContractScreen() {
  const nav = useNavigation<any>();
  const handleSign = () => {
    Alert.alert('Ký hợp đồng', 'Sau khi ký, bạn sẽ được chuyển sang trang thanh toán. Tiền sẽ được giữ an toàn cho đến khi hoàn thành.', [
      { text: 'Xem lại', style: 'cancel' },
      { text: '✓ Xác nhận & Thanh toán', onPress: () => nav.navigate('Payment') },
    ]);
  };
  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <View style={styles.idRow}>
        <Text style={styles.idLabel}>Mã hợp đồng</Text>
        <Text style={styles.idVal}>{CONTRACT.id}</Text>
      </View>
      <View style={[styles.badge, { backgroundColor: '#fef3c7', alignSelf: 'flex-start', marginBottom: 20 }]}><Text style={[styles.badgeTxt, { color: '#d97706' }]}>⏳ Chờ thanh toán</Text></View>

      <Card title="Thông tin các bên">
        <Party label="Chủ nhà" initials="TB" name={CONTRACT.homeownerName} color="#6366f1" />
        <Party label="Thợ thi công" initials="NT" name={CONTRACT.workerName} color="#10b981" />
      </Card>

      <Card title="Chi tiết công việc">
        <Row label="Loại việc" val={CONTRACT.jobType} />
        <Row label="Diện tích" val={`${CONTRACT.area} m²`} />
        <Row label="Địa chỉ" val={CONTRACT.address} />
        <Row label="Hạn hoàn thành" val={CONTRACT.deadline} />
      </Card>

      <Card title="Thanh toán">
        <Row label="Giá thỏa thuận" val={fmt(CONTRACT.price)} valColor="#1e293b" bold />
        <Row label="Phí sàn (5%)" val={'-' + fmt(CONTRACT.platformFee)} valColor="#ef4444" />
        <Row label="Thợ nhận được" val={fmt(CONTRACT.workerReceives)} valColor="#10b981" />
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Bạn cần thanh toán</Text>
          <Text style={styles.totalVal}>{fmt(CONTRACT.price)}</Text>
        </View>
      </Card>

      <Card title="Điều khoản">
        <Text style={styles.terms}>Hợp đồng có hiệu lực khi chủ nhà thanh toán vào hệ thống escrow. Thợ cam kết hoàn thành đúng tiến độ và chất lượng như mô tả. Tiền chỉ được giải phóng sau khi chủ nhà xác nhận hoàn thành. Trong trường hợp tranh chấp, Admin sẽ xem xét và phán quyết trong 2-3 ngày làm việc.</Text>
      </Card>

      <View style={styles.escrow}><Text style={styles.escrowIcon}>🛡️</Text><Text style={styles.escrowTxt}>Tiền được bảo vệ bởi hệ thống Escrow – chỉ giải phóng khi bạn xác nhận hoàn thành</Text></View>

      <TouchableOpacity style={styles.signBtn} onPress={handleSign} activeOpacity={0.85}>
        <Text style={styles.signBtnTxt}>✍️ Ký hợp đồng & Thanh toán</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function Card({ title, children }: any) {
  return <View style={styles.card}><Text style={styles.cardTitle}>{title}</Text>{children}</View>;
}
function Row({ label, val, valColor, bold }: any) {
  return <View style={styles.row}><Text style={styles.rowLabel}>{label}</Text><Text style={[styles.rowVal, valColor && { color: valColor }, bold && { fontWeight: '700' }]}>{val}</Text></View>;
}
function Party({ label, initials, name, color }: any) {
  return <View style={styles.party}><View style={[styles.partyAvatar, { backgroundColor: color + '22' }]}><Text style={[styles.partyInitials, { color }]}>{initials}</Text></View><View><Text style={styles.partyLabel}>{label}</Text><Text style={styles.partyName}>{name}</Text></View></View>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  idRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  idLabel: { color: '#94a3b8', fontSize: 13 },
  idVal: { color: '#6366f1', fontSize: 13, fontWeight: '700' },
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  badgeTxt: { fontWeight: '700', fontSize: 13 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#1e293b', marginBottom: 14, borderBottomWidth: 1, borderBottomColor: '#f1f5f9', paddingBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  rowLabel: { color: '#64748b', fontSize: 14 },
  rowVal: { color: '#1e293b', fontSize: 14, flex: 1, textAlign: 'right' },
  party: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  partyAvatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  partyInitials: { fontSize: 16, fontWeight: '800' },
  partyLabel: { fontSize: 11, color: '#94a3b8', marginBottom: 2 },
  partyName: { fontSize: 15, fontWeight: '700', color: '#1e293b' },
  totalRow: { borderTopWidth: 2, borderTopColor: '#e2e8f0', paddingTop: 12, marginTop: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 15, fontWeight: '700', color: '#1e293b' },
  totalVal: { fontSize: 20, fontWeight: '900', color: '#6366f1' },
  terms: { fontSize: 13, color: '#64748b', lineHeight: 22 },
  escrow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#d1fae5', borderRadius: 12, padding: 14, gap: 10, marginBottom: 20 },
  escrowIcon: { fontSize: 22 },
  escrowTxt: { flex: 1, fontSize: 13, color: '#065f46', fontWeight: '500', lineHeight: 19 },
  signBtn: { backgroundColor: '#6366f1', borderRadius: 24, paddingVertical: 16, alignItems: 'center', shadowColor: '#6366f1', shadowOpacity: 0.35, shadowRadius: 8, elevation: 4 },
  signBtnTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
