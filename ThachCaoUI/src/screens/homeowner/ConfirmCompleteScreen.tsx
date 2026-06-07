import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const CHECKS = ['Chất lượng thi công đạt yêu cầu', 'Hoàn thành đúng hạn', 'Dọn dẹp sạch sẽ sau thi công', 'Đúng với mô tả ban đầu'];

export default function ConfirmCompleteScreen() {
  const nav = useNavigation<any>();
  const [checked, setChecked] = useState<boolean[]>(Array(CHECKS.length).fill(false));
  const [comment, setComment] = useState('');
  const toggle = (i: number) => setChecked(c => c.map((v, j) => j === i ? !v : v));
  const allChecked = checked.every(Boolean);

  const confirm = () => {
    Alert.alert('⚠️ Xác nhận cuối cùng', 'Sau khi xác nhận, tiền sẽ được chuyển ngay cho thợ và KHÔNG THỂ hoàn tác. Bạn chắc chắn?', [
      { text: 'Xem lại', style: 'cancel' },
      { text: '✓ Xác nhận giải phóng tiền', style: 'destructive', onPress: () => { Alert.alert('Thành công! 🎉', 'Tiền đã được giải phóng. Vui lòng để lại đánh giá cho thợ.', [{ text: 'Đánh giá ngay', onPress: () => nav.navigate('ReviewWorker') }]); } },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      {/* Warning */}
      <View style={styles.warning}>
        <Text style={styles.warningIcon}>⚠️</Text>
        <View style={styles.warningText}>
          <Text style={styles.warningTitle}>Lưu ý quan trọng</Text>
          <Text style={styles.warningDesc}>Sau khi xác nhận, tiền sẽ được chuyển cho thợ và KHÔNG THỂ hoàn tác. Hãy kiểm tra kỹ công trình trước khi xác nhận.</Text>
        </View>
      </View>

      {/* Finish photos */}
      <Text style={styles.sectionTitle}>Ảnh hoàn thành từ thợ</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 24 }}>
        {['Ảnh HT 1', 'Ảnh HT 2', 'Ảnh HT 3'].map(p => (
          <View key={p} style={styles.photoBox}><Text style={styles.photoTxt}>{p}</Text></View>
        ))}
      </ScrollView>

      {/* Checklist */}
      <Text style={styles.sectionTitle}>Checklist nghiệm thu</Text>
      <View style={styles.checkCard}>
        {CHECKS.map((c, i) => (
          <TouchableOpacity key={i} style={styles.checkRow} onPress={() => toggle(i)} activeOpacity={0.8}>
            <View style={[styles.checkbox, checked[i] && styles.checkboxDone]}>
              {checked[i] && <Text style={styles.checkMark}>✓</Text>}
            </View>
            <Text style={[styles.checkTxt, checked[i] && styles.checkTxtDone]}>{c}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Comment */}
      <Text style={styles.sectionTitle}>Nhận xét</Text>
      <TextInput style={styles.commentInput} placeholder="Nhận xét về chất lượng công trình..." value={comment} onChangeText={setComment} multiline numberOfLines={4} textAlignVertical="top" placeholderTextColor="#94a3b8" />

      {/* Buttons */}
      <TouchableOpacity style={styles.disputeBtn} onPress={() => nav.navigate('Dispute')} activeOpacity={0.85}>
        <Text style={styles.disputeBtnTxt}>⚠️ Mở tranh chấp</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.confirmBtn, !allChecked && { opacity: 0.4 }]} onPress={confirm} disabled={!allChecked} activeOpacity={0.85}>
        <Text style={styles.confirmBtnTxt}>✓ Xác nhận hoàn thành & Giải phóng tiền</Text>
      </TouchableOpacity>
      {!allChecked && <Text style={styles.hint}>Tick tất cả checklist để xác nhận</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  warning: { flexDirection: 'row', backgroundColor: '#fff7ed', borderRadius: 14, padding: 16, gap: 12, marginBottom: 24, borderLeftWidth: 4, borderLeftColor: '#f59e0b' },
  warningIcon: { fontSize: 24 },
  warningText: { flex: 1 },
  warningTitle: { fontSize: 15, fontWeight: '700', color: '#92400e', marginBottom: 4 },
  warningDesc: { fontSize: 13, color: '#b45309', lineHeight: 20 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#1e293b', marginBottom: 12 },
  photoBox: { width: 90, height: 90, borderRadius: 12, backgroundColor: '#e2e8f0', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  photoTxt: { fontSize: 11, color: '#94a3b8' },
  checkCard: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 24, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' },
  checkbox: { width: 24, height: 24, borderWidth: 2, borderColor: '#e2e8f0', borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  checkboxDone: { backgroundColor: '#10b981', borderColor: '#10b981' },
  checkMark: { color: '#fff', fontWeight: '900', fontSize: 13 },
  checkTxt: { flex: 1, fontSize: 14, color: '#374151' },
  checkTxtDone: { color: '#059669', fontWeight: '600' },
  commentInput: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1.5, borderColor: '#e2e8f0', padding: 14, fontSize: 14, minHeight: 100, marginBottom: 24 },
  disputeBtn: { borderWidth: 2, borderColor: '#ef4444', borderRadius: 24, paddingVertical: 14, alignItems: 'center', marginBottom: 12 },
  disputeBtnTxt: { color: '#ef4444', fontWeight: '700', fontSize: 15 },
  confirmBtn: { backgroundColor: '#10b981', borderRadius: 24, paddingVertical: 16, alignItems: 'center', marginBottom: 8, shadowColor: '#10b981', shadowOpacity: 0.35, shadowRadius: 8, elevation: 4 },
  confirmBtnTxt: { color: '#fff', fontWeight: '700', fontSize: 14 },
  hint: { textAlign: 'center', color: '#94a3b8', fontSize: 12 },
});
