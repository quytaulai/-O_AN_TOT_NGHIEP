import React from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList } from 'react-native';

const REVIEWS = [
  { id: 'r1', name: 'Trần T. B.', quality: 5, timeline: 5, attitude: 5, overall: 5, comment: 'Thợ làm rất chuyên nghiệp, sạch sẽ, đúng hẹn. Rất hài lòng! Sẽ thuê lại cho dự án tiếp theo.', type: 'Trần thạch cao', date: '28/06/2024' },
  { id: 'r2', name: 'Lê V. C.', quality: 4, timeline: 5, attitude: 5, overall: 4.7, comment: 'Làm việc nhanh, gọn. Thái độ nhiệt tình, chu đáo.', type: 'Vách ngăn', date: '20/06/2024' },
  { id: 'r3', name: 'Nguyễn T. D.', quality: 5, timeline: 4, attitude: 5, overall: 4.7, comment: 'Tay nghề cao, chỉnh chu từng chi tiết nhỏ. Bề mặt hoàn thiện rất đẹp.', type: 'Sơn bả', date: '10/06/2024' },
  { id: 'r4', name: 'Phạm V. E.', quality: 5, timeline: 5, attitude: 4, overall: 4.7, comment: 'Hoàn thành trước hạn, chất lượng đúng với cam kết.', type: 'Phào chỉ', date: '25/05/2024' },
  { id: 'r5', name: 'Đỗ T. F.', quality: 4, timeline: 4, attitude: 5, overall: 4.3, comment: 'Thợ nhiệt tình, giải thích rõ ràng các bước thi công.', type: 'Trần thạch cao', date: '15/05/2024' },
];

const miniStars = (n: number) => [1,2,3,4,5].map(i => i <= Math.round(n) ? '★' : '☆').join('');

export default function MyReviewsScreen() {
  const avgQuality = REVIEWS.reduce((a, r) => a + r.quality, 0) / REVIEWS.length;
  const avgTimeline = REVIEWS.reduce((a, r) => a + r.timeline, 0) / REVIEWS.length;
  const avgAttitude = REVIEWS.reduce((a, r) => a + r.attitude, 0) / REVIEWS.length;
  const avgOverall = REVIEWS.reduce((a, r) => a + r.overall, 0) / REVIEWS.length;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Summary card */}
      <View style={styles.summaryCard}>
        <View style={styles.overallSection}>
          <Text style={styles.overallStar}>⭐</Text>
          <Text style={styles.overallNum}>{avgOverall.toFixed(1)}</Text>
          <Text style={styles.overallLabel}>Dựa trên {REVIEWS.length} đánh giá</Text>
        </View>
        <View style={styles.subRatings}>
          <SubRating label="Chất lượng" val={avgQuality} />
          <SubRating label="Đúng hẹn" val={avgTimeline} />
          <SubRating label="Thái độ" val={avgAttitude} />
        </View>
      </View>

      {/* Reviews list */}
      <View style={styles.listSection}>
        <Text style={styles.listTitle}>Đánh giá chi tiết</Text>
        {REVIEWS.map(r => (
          <View key={r.id} style={styles.reviewCard}>
            <View style={styles.reviewTop}>
              <View style={styles.avatar}><Text style={styles.avatarTxt}>{r.name[0]}</Text></View>
              <View style={styles.reviewInfo}>
                <Text style={styles.reviewName}>{r.name}</Text>
                <Text style={styles.reviewDate}>{r.date}</Text>
              </View>
              <View>
                <Text style={styles.stars}>{miniStars(r.overall)}</Text>
                <Text style={styles.overall}>{r.overall.toFixed(1)}</Text>
              </View>
            </View>
            <View style={styles.typePill}><Text style={styles.typePillTxt}>{r.type}</Text></View>
            <Text style={styles.comment}>"{r.comment}"</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function SubRating({ label, val }: any) {
  return (
    <View style={styles.subRow}>
      <Text style={styles.subLabel}>{label}</Text>
      <Text style={styles.subStars}>{[1,2,3,4,5].map(i => i <= Math.round(val) ? '⭐' : '☆').join('')}</Text>
      <Text style={styles.subVal}>{val.toFixed(1)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  summaryCard: { backgroundColor: '#fff', margin: 16, borderRadius: 16, padding: 20, shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 8, elevation: 3 },
  overallSection: { alignItems: 'center', marginBottom: 16 },
  overallStar: { fontSize: 40 },
  overallNum: { fontSize: 48, fontWeight: '900', color: '#f59e0b', lineHeight: 56 },
  overallLabel: { fontSize: 13, color: '#94a3b8', marginTop: 4 },
  subRatings: { borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 14, gap: 8 },
  subRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  subLabel: { width: 90, fontSize: 13, color: '#64748b', fontWeight: '500' },
  subStars: { flex: 1, fontSize: 14 },
  subVal: { fontSize: 14, fontWeight: '700', color: '#f59e0b', width: 36, textAlign: 'right' },
  listSection: { paddingHorizontal: 16 },
  listTitle: { fontSize: 17, fontWeight: '700', color: '#1e293b', marginBottom: 14 },
  reviewCard: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  reviewTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { color: '#fff', fontWeight: '700', fontSize: 16 },
  reviewInfo: { flex: 1 },
  reviewName: { fontSize: 14, fontWeight: '700', color: '#1e293b' },
  reviewDate: { fontSize: 12, color: '#94a3b8', marginTop: 2 },
  stars: { fontSize: 14, color: '#f59e0b' },
  overall: { fontSize: 13, color: '#f59e0b', fontWeight: '700', textAlign: 'right' },
  typePill: { alignSelf: 'flex-start', backgroundColor: '#ede9fe', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3, marginBottom: 10 },
  typePillTxt: { fontSize: 11, color: '#6366f1', fontWeight: '600' },
  comment: { fontSize: 13, color: '#64748b', fontStyle: 'italic', lineHeight: 20 },
});
