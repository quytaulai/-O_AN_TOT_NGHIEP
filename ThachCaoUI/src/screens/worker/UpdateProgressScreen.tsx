import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const STAGES = [{ n: 1, label: 'Chuẩn bị & Khung xương' }, { n: 2, label: 'Ốp tấm & Hoàn thiện' }, { n: 3, label: 'Sơn & Nghiệm thu' }];
const PCT_OPTS = [25, 50, 75, 100];

export default function UpdateProgressScreen() {
  const nav = useNavigation<any>();
  const [stage, setStage] = useState(1);
  const [pct, setPct] = useState<number | null>(null);
  const [note, setNote] = useState('');

  const submit = () => {
    if (!pct) { Alert.alert('Vui lòng chọn % tiến độ'); return; }
    Alert.alert('Cập nhật thành công! 📸', 'Chủ nhà đã được thông báo về tiến độ của bạn.', [{ text: 'OK', onPress: () => nav.goBack() }]);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Stage selector */}
        <Text style={styles.label}>Giai đoạn thi công</Text>
        <View style={styles.stagesRow}>
          {STAGES.map(s => (
            <TouchableOpacity key={s.n} style={[styles.stageBtn, stage === s.n && styles.stageBtnActive]} onPress={() => setStage(s.n)} activeOpacity={0.8}>
              <Text style={[styles.stageBtnTxt, stage === s.n && styles.stageBtnTxtActive]}>GĐ {s.n}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.stageName}>{STAGES.find(s => s.n === stage)?.label}</Text>

        {/* Progress % */}
        <Text style={styles.label}>Mức độ hoàn thành</Text>
        <View style={styles.pctRow}>
          {PCT_OPTS.map(p => (
            <TouchableOpacity key={p} style={[styles.pctBtn, pct === p && styles.pctBtnActive]} onPress={() => setPct(p)} activeOpacity={0.8}>
              <Text style={[styles.pctBtnTxt, pct === p && styles.pctBtnTxtActive]}>{p}%</Text>
            </TouchableOpacity>
          ))}
        </View>
        {pct && <View style={styles.pctBar}><View style={[styles.pctFill, { width: `${pct}%` as any }]} /></View>}

        {/* Note */}
        <Text style={styles.label}>Ghi chú tiến độ</Text>
        <TextInput style={styles.noteInput} placeholder="Mô tả công việc đã hoàn thành trong giai đoạn này..." value={note} onChangeText={setNote} multiline numberOfLines={4} textAlignVertical="top" placeholderTextColor="#94a3b8" />

        {/* Photo upload */}
        <Text style={styles.label}>Ảnh tiến độ <Text style={styles.required}>(bắt buộc ít nhất 1 ảnh)</Text></Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
          <TouchableOpacity style={styles.addPhoto}><Text style={styles.addPhotoTxt}>+</Text><Text style={styles.addPhotoLabel}>Thêm ảnh</Text></TouchableOpacity>
          {['Ảnh 1', 'Ảnh 2'].map(p => (
            <View key={p} style={styles.photoPlaceholder}><Text style={styles.photoPlaceholderTxt}>{p}</Text></View>
          ))}
        </ScrollView>

        <View style={styles.warningRow}>
          <Text>⚠️</Text>
          <Text style={styles.warningTxt}>Sau khi gửi, chủ nhà sẽ nhận được thông báo về cập nhật tiến độ</Text>
        </View>

        <TouchableOpacity style={[styles.submitBtn, !pct && { opacity: 0.4 }]} onPress={submit} disabled={!pct} activeOpacity={0.85}>
          <Text style={styles.submitBtnTxt}>📸 Gửi cập nhật tiến độ</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 40, backgroundColor: '#f8fafc' },
  label: { fontSize: 14, fontWeight: '700', color: '#374151', marginBottom: 10, marginTop: 16 },
  stagesRow: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  stageBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 1.5, borderColor: '#e2e8f0', alignItems: 'center', backgroundColor: '#fff' },
  stageBtnActive: { backgroundColor: '#6366f1', borderColor: '#6366f1' },
  stageBtnTxt: { fontSize: 14, fontWeight: '700', color: '#64748b' },
  stageBtnTxtActive: { color: '#fff' },
  stageName: { fontSize: 13, color: '#6366f1', fontWeight: '600', marginBottom: 4 },
  pctRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  pctBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, borderWidth: 1.5, borderColor: '#e2e8f0', alignItems: 'center', backgroundColor: '#fff' },
  pctBtnActive: { backgroundColor: '#10b981', borderColor: '#10b981' },
  pctBtnTxt: { fontSize: 15, fontWeight: '700', color: '#64748b' },
  pctBtnTxtActive: { color: '#fff' },
  pctBar: { height: 8, backgroundColor: '#e2e8f0', borderRadius: 4, marginBottom: 4 },
  pctFill: { height: 8, backgroundColor: '#10b981', borderRadius: 4 },
  noteInput: { borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 12, padding: 14, fontSize: 14, minHeight: 100, backgroundColor: '#fff' },
  required: { color: '#ef4444', fontWeight: '400', fontSize: 12 },
  addPhoto: { width: 90, height: 90, borderWidth: 2, borderColor: '#6366f1', borderStyle: 'dashed', borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  addPhotoTxt: { fontSize: 28, color: '#6366f1' },
  addPhotoLabel: { fontSize: 10, color: '#6366f1', fontWeight: '600' },
  photoPlaceholder: { width: 90, height: 90, borderRadius: 12, backgroundColor: '#d1fae5', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  photoPlaceholderTxt: { fontSize: 12, color: '#059669' },
  warningRow: { flexDirection: 'row', gap: 8, backgroundColor: '#fff7ed', borderRadius: 10, padding: 12, marginBottom: 20, alignItems: 'flex-start' },
  warningTxt: { flex: 1, fontSize: 13, color: '#92400e' },
  submitBtn: { backgroundColor: '#6366f1', borderRadius: 24, paddingVertical: 16, alignItems: 'center', shadowColor: '#6366f1', shadowOpacity: 0.35, shadowRadius: 8, elevation: 4 },
  submitBtnTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
