import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const REASONS = ['Chất lượng không đạt yêu cầu', 'Thợ bỏ công trình giữa chừng', 'Không đúng với mô tả', 'Thợ không phản hồi', 'Lý do khác'];

export default function DisputeScreen() {
  const nav = useNavigation<any>();
  const [reason, setReason] = useState('');
  const [desc, setDesc] = useState('');
  const [showPicker, setShowPicker] = useState(false);

  const submit = () => {
    if (!reason || !desc) { Alert.alert('Thiếu thông tin', 'Vui lòng chọn lý do và mô tả chi tiết'); return; }
    Alert.alert('Đã gửi yêu cầu', 'Admin sẽ xem xét và phản hồi trong 2-3 ngày làm việc.', [{ text: 'OK', onPress: () => nav.goBack() }]);
  };

  return (
    <>
      <ScrollView style={styles.container} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <View style={styles.infoBanner}>
          <Text style={styles.infoIcon}>ℹ️</Text>
          <Text style={styles.infoTxt}>Admin sẽ xem xét bằng chứng từ cả hai bên và đưa ra phán quyết trong 2-3 ngày làm việc</Text>
        </View>

        <Text style={styles.label}>Lý do tranh chấp *</Text>
        <TouchableOpacity style={styles.picker} onPress={() => setShowPicker(true)}>
          <Text style={[styles.pickerTxt, !reason && { color: '#94a3b8' }]}>{reason || 'Chọn lý do...'}</Text>
          <Text>▼</Text>
        </TouchableOpacity>

        <Text style={styles.label}>Mô tả chi tiết vấn đề *</Text>
        <TextInput style={styles.descInput} placeholder="Mô tả cụ thể vấn đề bạn gặp phải, thời điểm xảy ra, thiệt hại ước tính..." value={desc} onChangeText={setDesc} multiline numberOfLines={6} textAlignVertical="top" placeholderTextColor="#94a3b8" />

        <Text style={styles.label}>Bằng chứng đính kèm</Text>
        <View style={styles.uploadArea}>
          <Text style={styles.uploadIcon}>📎</Text>
          <Text style={styles.uploadTxt}>Thêm ảnh/video bằng chứng</Text>
          <Text style={styles.uploadHint}>Hỗ trợ JPG, PNG, MP4 (tối đa 10MB)</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 24 }}>
          {['Bằng chứng 1', 'Bằng chứng 2'].map(p => (
            <View key={p} style={styles.photoBox}><Text style={styles.photoTxt}>{p}</Text></View>
          ))}
        </ScrollView>

        <View style={styles.warningRow}>
          <Text>⚠️</Text>
          <Text style={styles.warningTxt}>Tiền trong Escrow sẽ bị tạm giữ cho đến khi tranh chấp được giải quyết</Text>
        </View>

        <TouchableOpacity style={[styles.submitBtn, (!reason || !desc) && { opacity: 0.4 }]} onPress={submit} disabled={!reason || !desc} activeOpacity={0.85}>
          <Text style={styles.submitBtnTxt}>🚨 Gửi yêu cầu tranh chấp</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={showPicker} transparent animationType="slide">
        <TouchableOpacity style={styles.backdrop} onPress={() => setShowPicker(false)} activeOpacity={1} />
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>Chọn lý do tranh chấp</Text>
          {REASONS.map(r => (
            <TouchableOpacity key={r} style={[styles.modalItem, reason === r && styles.modalItemActive]} onPress={() => { setReason(r); setShowPicker(false); }}>
              <Text style={[styles.modalItemTxt, reason === r && { color: '#6366f1', fontWeight: '700' }]}>{r}</Text>
              {reason === r && <Text style={{ color: '#6366f1' }}>✓</Text>}
            </TouchableOpacity>
          ))}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  infoBanner: { flexDirection: 'row', backgroundColor: '#dbeafe', borderRadius: 12, padding: 14, gap: 10, marginBottom: 24, alignItems: 'flex-start' },
  infoIcon: { fontSize: 20 },
  infoTxt: { flex: 1, fontSize: 13, color: '#1e40af', lineHeight: 20, fontWeight: '500' },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 8, marginTop: 16 },
  picker: { borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 10, padding: 14, backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pickerTxt: { fontSize: 15, color: '#1e293b' },
  descInput: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1.5, borderColor: '#e2e8f0', padding: 14, fontSize: 14, minHeight: 140 },
  uploadArea: { borderWidth: 2, borderColor: '#e2e8f0', borderStyle: 'dashed', borderRadius: 12, padding: 20, alignItems: 'center', backgroundColor: '#f8fafc', marginBottom: 12 },
  uploadIcon: { fontSize: 32, marginBottom: 8 },
  uploadTxt: { fontSize: 14, fontWeight: '600', color: '#374151' },
  uploadHint: { fontSize: 12, color: '#94a3b8', marginTop: 4 },
  photoBox: { width: 80, height: 80, borderRadius: 10, backgroundColor: '#fee2e2', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  photoTxt: { fontSize: 10, color: '#dc2626' },
  warningRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', backgroundColor: '#fff7ed', borderRadius: 10, padding: 12, marginBottom: 20 },
  warningTxt: { flex: 1, fontSize: 13, color: '#92400e' },
  submitBtn: { backgroundColor: '#ef4444', borderRadius: 24, paddingVertical: 16, alignItems: 'center', shadowColor: '#ef4444', shadowOpacity: 0.35, shadowRadius: 8, elevation: 4 },
  submitBtnTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  modal: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 17, fontWeight: '700', color: '#1e293b', marginBottom: 16 },
  modalItem: { paddingVertical: 14, paddingHorizontal: 12, borderRadius: 10, flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  modalItemActive: { backgroundColor: '#fee2e2' },
  modalItemTxt: { fontSize: 15, color: '#374151' },
});
