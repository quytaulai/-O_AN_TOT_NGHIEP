import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const CRITERIA = [
  { key: 'quality', label: 'Chất lượng thi công' },
  { key: 'timeline', label: 'Đúng tiến độ' },
  { key: 'attitude', label: 'Thái độ làm việc' },
];

export default function ReviewWorkerScreen() {
  const nav = useNavigation<any>();
  const [ratings, setRatings] = useState<Record<string, number>>({ quality: 0, timeline: 0, attitude: 0 });
  const [comment, setComment] = useState('');
  const overall = Object.values(ratings).filter(v => v > 0).length > 0 ? (Object.values(ratings).reduce((a, b) => a + b, 0) / 3) : 0;
  const setRating = (key: string, val: number) => setRatings(r => ({ ...r, [key]: val }));

  const submit = () => {
    if (!overall) { Alert.alert('Vui lòng chọn ít nhất 1 đánh giá'); return; }
    Alert.alert('Cảm ơn! ⭐', 'Đánh giá của bạn đã được gửi thành công.', [{ text: 'OK', onPress: () => nav.navigate('MyJobs') }]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      {/* Worker info */}
      <View style={styles.workerCard}>
        <View style={styles.avatar}><Text style={styles.avatarTxt}>NT</Text></View>
        <Text style={styles.workerName}>Nguyễn Văn Thợ</Text>
        <Text style={styles.jobRef}>Trần thạch cao phòng khách 30m²</Text>
      </View>

      {/* Ratings */}
      {CRITERIA.map(c => (
        <View key={c.key} style={styles.ratingRow}>
          <Text style={styles.ratingLabel}>{c.label}</Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map(i => (
              <TouchableOpacity key={i} onPress={() => setRating(c.key, i)} activeOpacity={0.7}>
                <Text style={[styles.star, i <= (ratings[c.key] ?? 0) && styles.starActive]}>★</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      {/* Overall */}
      {overall > 0 && (
        <View style={styles.overallCard}>
          <Text style={styles.overallLabel}>Đánh giá tổng thể</Text>
          <Text style={styles.overallStar}>⭐</Text>
          <Text style={styles.overallNum}>{overall.toFixed(1)}</Text>
        </View>
      )}

      {/* Comment */}
      <Text style={styles.commentLabel}>Chia sẻ trải nghiệm của bạn</Text>
      <TextInput style={styles.commentInput} placeholder="Thợ có làm bạn hài lòng không? Chia sẻ để giúp chủ nhà khác chọn được thợ tốt..." value={comment} onChangeText={setComment} multiline numberOfLines={5} textAlignVertical="top" placeholderTextColor="#94a3b8" />

      <TouchableOpacity style={[styles.submitBtn, !overall && { opacity: 0.4 }]} onPress={submit} disabled={!overall} activeOpacity={0.85}>
        <Text style={styles.submitBtnTxt}>⭐ Gửi đánh giá</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  workerCard: { backgroundColor: '#fff', borderRadius: 14, padding: 20, alignItems: 'center', marginBottom: 24, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarTxt: { fontSize: 26, fontWeight: '800', color: '#fff' },
  workerName: { fontSize: 18, fontWeight: '800', color: '#1e293b' },
  jobRef: { fontSize: 13, color: '#64748b', marginTop: 4 },
  ratingRow: { backgroundColor: '#fff', borderRadius: 12, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  ratingLabel: { fontSize: 14, fontWeight: '600', color: '#374151' },
  starsRow: { flexDirection: 'row', gap: 6 },
  star: { fontSize: 28, color: '#e2e8f0' },
  starActive: { color: '#f59e0b' },
  overallCard: { backgroundColor: '#fef3c7', borderRadius: 14, padding: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginVertical: 16 },
  overallLabel: { fontSize: 15, fontWeight: '600', color: '#92400e' },
  overallStar: { fontSize: 28 },
  overallNum: { fontSize: 32, fontWeight: '900', color: '#d97706' },
  commentLabel: { fontSize: 16, fontWeight: '700', color: '#1e293b', marginBottom: 10 },
  commentInput: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1.5, borderColor: '#e2e8f0', padding: 14, fontSize: 14, minHeight: 120, marginBottom: 24 },
  submitBtn: { backgroundColor: '#6366f1', borderRadius: 24, paddingVertical: 16, alignItems: 'center', shadowColor: '#6366f1', shadowOpacity: 0.35, shadowRadius: 8, elevation: 4 },
  submitBtnTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
