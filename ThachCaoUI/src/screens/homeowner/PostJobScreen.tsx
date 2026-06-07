import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Alert, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const JOB_TYPES = ['Trần thạch cao', 'Vách ngăn', 'Ốp tường', 'Phào chỉ trang trí', 'Sơn bả', 'Toàn bộ công trình'];

export default function PostJobScreen() {
  const nav = useNavigation<any>();
  const [form, setForm] = useState({ title: '', type: '', area: '', address: '', budget: '', deadline: '2024-07-30', description: '', special: '' });
  const [showPicker, setShowPicker] = useState(false);
  const set = (k: string) => (v: string) => setForm(f => ({ ...f, [k]: v }));

  const handlePost = () => {
    if (!form.title || !form.type || !form.address) { Alert.alert('Thiếu thông tin', 'Vui lòng điền đầy đủ tiêu đề, loại việc và địa chỉ'); return; }
    Alert.alert('Đăng việc thành công! 🎉', 'Công việc đã được đăng. Thợ sẽ sớm gửi báo giá cho bạn.', [{ text: 'Xem việc của tôi', onPress: () => nav.goBack() }]);
  };

  return (
    <>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Field label="Tiêu đề công việc *" placeholder="VD: Làm trần thạch cao phòng khách 30m²" value={form.title} onChangeText={set('title')} />

          <Text style={styles.label}>Loại công việc *</Text>
          <TouchableOpacity style={styles.picker} onPress={() => setShowPicker(true)}>
            <Text style={[styles.pickerTxt, !form.type && { color: '#94a3b8' }]}>{form.type || 'Chọn loại công việc...'}</Text>
            <Text>▼</Text>
          </TouchableOpacity>

          <Text style={styles.label}>Diện tích (m²) *</Text>
          <View style={styles.suffixRow}>
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="VD: 30" value={form.area} onChangeText={set('area')} keyboardType="numeric" placeholderTextColor="#94a3b8" />
            <View style={styles.suffix}><Text style={styles.suffixTxt}>m²</Text></View>
          </View>

          <Field label="Địa chỉ thi công *" placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/TP" value={form.address} onChangeText={set('address')} multiline />

          <Text style={styles.label}>Ngân sách dự kiến (₫)</Text>
          <View style={styles.suffixRow}>
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="VD: 5000000" value={form.budget} onChangeText={set('budget')} keyboardType="numeric" placeholderTextColor="#94a3b8" />
            <View style={styles.suffix}><Text style={styles.suffixTxt}>₫</Text></View>
          </View>

          <Text style={styles.label}>Hạn hoàn thành</Text>
          <TouchableOpacity style={styles.datePicker}>
            <Text style={styles.dateValue}>📅 {form.deadline}</Text>
            <Text style={styles.dateHint}>(Nhấn để thay đổi)</Text>
          </TouchableOpacity>

          <Field label="Mô tả chi tiết" placeholder="Mô tả yêu cầu cụ thể: chiều cao trần, loại vật liệu, phong cách..." value={form.description} onChangeText={set('description')} multiline rows={4} />
          <Field label="Yêu cầu đặc biệt (tuỳ chọn)" placeholder="VD: có kinh nghiệm chung cư cao cấp, thi công ngoài giờ hành chính..." value={form.special} onChangeText={set('special')} multiline />

          <Text style={styles.label}>Hình ảnh đính kèm</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoRow}>
            <TouchableOpacity style={styles.addPhoto}><Text style={styles.addPhotoTxt}>+</Text><Text style={styles.addPhotoLabel}>Thêm ảnh</Text></TouchableOpacity>
            {['Ảnh 1', 'Ảnh 2', 'Ảnh 3'].map(l => (
              <View key={l} style={styles.photoPlaceholder}><Text style={styles.photoLabel}>{l}</Text></View>
            ))}
          </ScrollView>

          <TouchableOpacity style={styles.submitBtn} onPress={handlePost} activeOpacity={0.85}>
            <Text style={styles.submitTxt}>🚀 Đăng việc ngay</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Job Type Modal */}
      <Modal visible={showPicker} transparent animationType="slide">
        <TouchableOpacity style={styles.backdrop} onPress={() => setShowPicker(false)} activeOpacity={1} />
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>Chọn loại công việc</Text>
          {JOB_TYPES.map(t => (
            <TouchableOpacity key={t} style={[styles.modalItem, form.type === t && styles.modalItemActive]} onPress={() => { setForm(f => ({ ...f, type: t })); setShowPicker(false); }}>
              <Text style={[styles.modalItemTxt, form.type === t && { color: '#6366f1', fontWeight: '700' }]}>{t}</Text>
              {form.type === t && <Text style={{ color: '#6366f1' }}>✓</Text>}
            </TouchableOpacity>
          ))}
        </View>
      </Modal>
    </>
  );
}

function Field({ label, placeholder, value, onChangeText, multiline, rows }: any) {
  return (
    <>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={[styles.input, multiline && { minHeight: (rows ?? 2) * 40, textAlignVertical: 'top' }]} placeholder={placeholder} value={value} onChangeText={onChangeText} multiline={multiline} numberOfLines={rows} placeholderTextColor="#94a3b8" />
    </>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 40, backgroundColor: '#f8fafc' },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6, marginTop: 16 },
  input: { borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 10, padding: 14, fontSize: 15, color: '#1e293b', backgroundColor: '#fff' },
  suffixRow: { flexDirection: 'row', gap: 8 },
  suffix: { borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 10, paddingHorizontal: 14, justifyContent: 'center', backgroundColor: '#f1f5f9' },
  suffixTxt: { fontSize: 15, color: '#64748b', fontWeight: '600' },
  picker: { borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 10, padding: 14, backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pickerTxt: { fontSize: 15, color: '#1e293b' },
  datePicker: { borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 10, padding: 14, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', gap: 10 },
  dateValue: { fontSize: 15, color: '#1e293b', fontWeight: '500' },
  dateHint: { fontSize: 12, color: '#94a3b8' },
  photoRow: { marginBottom: 8 },
  addPhoto: { width: 80, height: 80, borderWidth: 2, borderColor: '#6366f1', borderStyle: 'dashed', borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  addPhotoTxt: { fontSize: 28, color: '#6366f1' },
  addPhotoLabel: { fontSize: 10, color: '#6366f1', fontWeight: '600' },
  photoPlaceholder: { width: 80, height: 80, borderRadius: 12, backgroundColor: '#e2e8f0', alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  photoLabel: { fontSize: 12, color: '#94a3b8' },
  submitBtn: { backgroundColor: '#6366f1', borderRadius: 24, paddingVertical: 16, alignItems: 'center', marginTop: 28, shadowColor: '#6366f1', shadowOpacity: 0.35, shadowRadius: 8, elevation: 4 },
  submitTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  modal: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 17, fontWeight: '700', color: '#1e293b', marginBottom: 16 },
  modalItem: { paddingVertical: 14, paddingHorizontal: 12, borderRadius: 10, flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  modalItemActive: { backgroundColor: '#ede9fe' },
  modalItemTxt: { fontSize: 15, color: '#374151' },
});
