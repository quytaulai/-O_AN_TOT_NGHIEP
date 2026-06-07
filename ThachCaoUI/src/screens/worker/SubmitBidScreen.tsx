import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

const fmt = (n: number) => n.toLocaleString('vi-VN') + ' ₫';
const TIMELINE_OPTS = ['3 ngày', '5 ngày', '7 ngày', '10 ngày', 'Tùy chỉnh'];

export default function SubmitBidScreen() {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const ownerBudget = route.params?.budget ?? 5000000;
  const [price, setPrice] = useState('');
  const [timeline, setTimeline] = useState('5 ngày');
  const [customDays, setCustomDays] = useState('');
  const [note, setNote] = useState('');

  const submit = () => {
    if (!price) { Alert.alert('Vui lòng nhập giá đề xuất'); return; }
    Alert.alert('Báo giá đã gửi! 🎉', 'Chủ nhà sẽ xem xét và phản hồi sớm nhất có thể.', [{ text: 'Xem báo giá của tôi', onPress: () => nav.navigate('Công việc') }]);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Job summary */}
        <View style={styles.jobCard}>
          <Text style={styles.jobLabel}>Công việc bạn báo giá</Text>
          <Text style={styles.jobTitle}>Trần thạch cao phòng khách 30m²</Text>
          <Text style={styles.budgetHint}>💡 Ngân sách chủ nhà: <Text style={styles.budgetVal}>{fmt(ownerBudget)}</Text></Text>
        </View>

        {/* Price */}
        <Text style={styles.label}>Giá đề xuất của bạn (₫) *</Text>
        <View style={styles.priceRow}>
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="VD: 4500000" value={price} onChangeText={setPrice} keyboardType="numeric" placeholderTextColor="#94a3b8" />
          <View style={styles.suffix}><Text style={styles.suffixTxt}>₫</Text></View>
        </View>
        {price ? <Text style={styles.priceFormatted}>{Number(price.replace(/\D/g, '')).toLocaleString('vi-VN') + ' ₫'}</Text> : null}

        {/* Timeline */}
        <Text style={styles.label}>Thời gian hoàn thành *</Text>
        <View style={styles.timelineGrid}>
          {TIMELINE_OPTS.map(t => (
            <TouchableOpacity key={t} style={[styles.timelineOpt, timeline === t && styles.timelineOptActive]} onPress={() => setTimeline(t)} activeOpacity={0.8}>
              <Text style={[styles.timelineOptTxt, timeline === t && styles.timelineOptTxtActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {timeline === 'Tùy chỉnh' && (
          <View style={styles.customRow}>
            <TextInput style={[styles.input, { flex: 1 }]} placeholder="Số ngày" value={customDays} onChangeText={setCustomDays} keyboardType="numeric" placeholderTextColor="#94a3b8" />
            <Text style={styles.daysLabel}>ngày</Text>
          </View>
        )}

        {/* Note */}
        <Text style={styles.label}>Giới thiệu & Đề nghị</Text>
        <TextInput style={styles.noteInput} placeholder="Giới thiệu kinh nghiệm của bạn với loại công việc này, phong cách làm việc, cam kết chất lượng..." value={note} onChangeText={setNote} multiline numberOfLines={5} textAlignVertical="top" placeholderTextColor="#94a3b8" />

        {/* Preview */}
        {price && (
          <View style={styles.previewCard}>
            <Text style={styles.previewTitle}>👀 Xem trước báo giá</Text>
            <View style={styles.previewRow}><Text style={styles.previewLabel}>Giá đề xuất:</Text><Text style={styles.previewVal}>{Number(price.replace(/\D/g, '')).toLocaleString('vi-VN')} ₫</Text></View>
            <View style={styles.previewRow}><Text style={styles.previewLabel}>Thời gian:</Text><Text style={styles.previewVal}>{timeline === 'Tùy chỉnh' ? `${customDays} ngày` : timeline}</Text></View>
          </View>
        )}

        {/* Escrow info */}
        <View style={styles.escrow}><Text style={styles.escrowIcon}>🛡️</Text><Text style={styles.escrowTxt}>Thanh toán được bảo vệ qua Escrow – bạn chỉ nhận tiền khi hoàn thành</Text></View>

        <TouchableOpacity style={[styles.submitBtn, !price && { opacity: 0.4 }]} onPress={submit} disabled={!price} activeOpacity={0.85}>
          <Text style={styles.submitBtnTxt}>✉️ Gửi báo giá</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, paddingBottom: 40, backgroundColor: '#f8fafc' },
  jobCard: { backgroundColor: '#ede9fe', borderRadius: 14, padding: 16, marginBottom: 20 },
  jobLabel: { fontSize: 12, color: '#6366f1', fontWeight: '600', marginBottom: 4 },
  jobTitle: { fontSize: 15, fontWeight: '700', color: '#1e293b', marginBottom: 8 },
  budgetHint: { fontSize: 13, color: '#374151' },
  budgetVal: { color: '#10b981', fontWeight: '700' },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 8, marginTop: 16 },
  input: { borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 10, padding: 14, fontSize: 15, color: '#1e293b', backgroundColor: '#fff' },
  priceRow: { flexDirection: 'row', gap: 8 },
  suffix: { borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 10, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f1f5f9' },
  suffixTxt: { fontSize: 16, fontWeight: '700', color: '#64748b' },
  priceFormatted: { fontSize: 13, color: '#10b981', fontWeight: '600', marginTop: 6 },
  timelineGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  timelineOpt: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, borderWidth: 1.5, borderColor: '#e2e8f0', backgroundColor: '#fff' },
  timelineOptActive: { backgroundColor: '#6366f1', borderColor: '#6366f1' },
  timelineOptTxt: { fontSize: 14, color: '#374151', fontWeight: '600' },
  timelineOptTxtActive: { color: '#fff' },
  customRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  daysLabel: { fontSize: 15, color: '#374151' },
  noteInput: { borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 12, padding: 14, fontSize: 14, minHeight: 120, backgroundColor: '#fff' },
  previewCard: { backgroundColor: '#f0fdf4', borderRadius: 12, padding: 16, marginTop: 16, borderWidth: 1, borderColor: '#bbf7d0' },
  previewTitle: { fontSize: 14, fontWeight: '700', color: '#059669', marginBottom: 10 },
  previewRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  previewLabel: { fontSize: 13, color: '#374151' },
  previewVal: { fontSize: 13, fontWeight: '700', color: '#059669' },
  escrow: { flexDirection: 'row', backgroundColor: '#d1fae5', borderRadius: 12, padding: 14, gap: 10, marginVertical: 16, alignItems: 'flex-start' },
  escrowIcon: { fontSize: 20 },
  escrowTxt: { flex: 1, fontSize: 13, color: '#065f46', fontWeight: '500', lineHeight: 19 },
  submitBtn: { backgroundColor: '#6366f1', borderRadius: 24, paddingVertical: 16, alignItems: 'center', shadowColor: '#6366f1', shadowOpacity: 0.35, shadowRadius: 8, elevation: 4 },
  submitBtnTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
