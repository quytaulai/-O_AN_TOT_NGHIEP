import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const fmt = (n: number) => n.toLocaleString('vi-VN') + ' ₫';

export default function RequestReleaseScreen() {
  const nav = useNavigation<any>();
  const [reason, setReason] = useState('');
  const submit = () => {
    if (!reason) { Alert.alert('Vui lòng mô tả lý do yêu cầu'); return; }
    Alert.alert('Đã gửi yêu cầu', 'Admin sẽ xem xét và phản hồi trong 2-3 ngày làm việc.', [{ text: 'OK', onPress: () => nav.goBack() }]);
  };
  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <View style={styles.infoBanner}>
        <Text style={styles.infoIcon}>ℹ️</Text>
        <Text style={styles.infoTxt}>Bạn có thể yêu cầu Admin xét duyệt nếu chủ nhà chưa xác nhận sau 7 ngày từ khi bạn báo hoàn thành</Text>
      </View>
      <View style={styles.jobCard}>
        <Text style={styles.jobTitle}>Trần thạch cao phòng khách 30m²</Text>
        <View style={styles.jobRow}><Text style={styles.jobLabel}>Ngày hoàn thành:</Text><Text style={styles.jobVal}>28/06/2024</Text></View>
        <View style={styles.jobRow}><Text style={styles.jobLabel}>Số tiền chờ nhận:</Text><Text style={styles.jobAmount}>{fmt(4275000)}</Text></View>
      </View>
      <Text style={styles.label}>Mô tả lý do yêu cầu *</Text>
      <TextInput style={styles.input} placeholder="VD: Tôi đã hoàn thành công việc ngày 28/06 và gửi ảnh nghiệm thu nhưng chủ nhà chưa xác nhận sau 7 ngày..." value={reason} onChangeText={setReason} multiline numberOfLines={5} textAlignVertical="top" placeholderTextColor="#94a3b8" />
      <Text style={styles.label}>Ảnh bằng chứng hoàn thành</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
        <TouchableOpacity style={styles.addPhoto}><Text style={styles.addPhotoTxt}>+</Text><Text style={styles.addLabel}>Thêm ảnh</Text></TouchableOpacity>
        {['Bằng chứng 1', 'Bằng chứng 2'].map(p => <View key={p} style={styles.photo}><Text style={styles.photoTxt}>{p}</Text></View>)}
      </ScrollView>
      <View style={styles.warningRow}><Text>⚠️</Text><Text style={styles.warningTxt}>Admin sẽ xem xét bằng chứng từ cả hai bên trong 2-3 ngày làm việc</Text></View>
      <TouchableOpacity style={[styles.btn, !reason && { opacity: 0.4 }]} onPress={submit} disabled={!reason} activeOpacity={0.85}>
        <Text style={styles.btnTxt}>📤 Gửi yêu cầu giải phóng tiền</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  infoBanner: { flexDirection: 'row', backgroundColor: '#dbeafe', borderRadius: 12, padding: 14, gap: 10, marginBottom: 20, alignItems: 'flex-start' },
  infoIcon: { fontSize: 20 },
  infoTxt: { flex: 1, fontSize: 13, color: '#1e40af', lineHeight: 20, fontWeight: '500' },
  jobCard: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  jobTitle: { fontSize: 15, fontWeight: '700', color: '#1e293b', marginBottom: 10 },
  jobRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  jobLabel: { fontSize: 13, color: '#64748b' },
  jobVal: { fontSize: 13, color: '#374151' },
  jobAmount: { fontSize: 15, fontWeight: '800', color: '#10b981' },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 8, marginTop: 4 },
  input: { borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 12, padding: 14, fontSize: 14, minHeight: 120, backgroundColor: '#fff', marginBottom: 16 },
  addPhoto: { width: 80, height: 80, borderWidth: 2, borderColor: '#6366f1', borderStyle: 'dashed', borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  addPhotoTxt: { fontSize: 24, color: '#6366f1' },
  addLabel: { fontSize: 9, color: '#6366f1', fontWeight: '600' },
  photo: { width: 80, height: 80, borderRadius: 12, backgroundColor: '#d1fae5', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  photoTxt: { fontSize: 10, color: '#059669', textAlign: 'center' },
  warningRow: { flexDirection: 'row', gap: 8, backgroundColor: '#fff7ed', borderRadius: 10, padding: 12, marginBottom: 20, alignItems: 'flex-start' },
  warningTxt: { flex: 1, fontSize: 13, color: '#92400e' },
  btn: { backgroundColor: '#6366f1', borderRadius: 24, paddingVertical: 16, alignItems: 'center', shadowColor: '#6366f1', shadowOpacity: 0.35, shadowRadius: 8, elevation: 4 },
  btnTxt: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
