import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

const fmt = (n: number) => n.toLocaleString('vi-VN') + ' ₫';
const JOB = { id: '1', title: 'Trần thạch cao phòng khách 30m²', type: 'Trần thạch cao', area: 30, address: '123 Lê Lợi, Q.1, TP.HCM', budget: 5000000, deadline: '15/07/2024', bids: 3, postedAt: '2 giờ trước', homeowner: { name: 'Trần Thị B', initials: 'TB', rating: 4.6, reviews: 8, since: 'Tháng 3/2023' }, description: 'Cần làm trần thạch cao phẳng cho phòng khách rộng 30m². Chiều cao trần 2.8m. Yêu cầu hoàn thiện bả sơn sau khi làm trần. Vật liệu do thợ cung cấp.', special: 'Nhà trong hẻm, cần thông báo trước 30 phút khi đến. Chỉ thi công từ 8h-17h.' };

export default function JobDetailScreen() {
  const nav = useNavigation<any>();
  return (
    <View style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 100 }}>
        {/* Title */}
        <Text style={styles.title}>{JOB.title}</Text>
        <View style={styles.statusBadge}><Text style={styles.statusTxt}>🟢 Đang tìm thợ</Text></View>

        {/* Tags */}
        <View style={styles.tagsRow}>
          <View style={styles.tag}><Text style={styles.tagTxt}>{JOB.type}</Text></View>
          <View style={styles.tag}><Text style={styles.tagTxt}>📐 {JOB.area} m²</Text></View>
        </View>

        {/* Homeowner */}
        <Card title="Thông tin chủ nhà">
          <View style={styles.ownerRow}>
            <View style={styles.ownerAvatar}><Text style={styles.ownerInitials}>{JOB.homeowner.initials}</Text></View>
            <View>
              <Text style={styles.ownerName}>{JOB.homeowner.name}</Text>
              <Text style={styles.ownerMeta}>⭐ {JOB.homeowner.rating} · {JOB.homeowner.reviews} đánh giá từ thợ</Text>
              <Text style={styles.ownerMeta}>Thành viên từ {JOB.homeowner.since}</Text>
            </View>
          </View>
        </Card>

        {/* Location */}
        <Card title="Địa điểm thi công">
          <Text style={styles.address}>📍 {JOB.address}</Text>
          <View style={styles.mapPlaceholder}><Text style={styles.mapTxt}>🗺 Bản đồ</Text></View>
        </Card>

        {/* Description */}
        <Card title="Mô tả công việc">
          <Text style={styles.desc}>{JOB.description}</Text>
        </Card>

        {/* Photos */}
        <Card title="Hình ảnh đính kèm">
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {['Ảnh 1', 'Ảnh 2'].map(p => <View key={p} style={styles.photoBox}><Text style={styles.photoTxt}>{p}</Text></View>)}
          </ScrollView>
        </Card>

        {/* Budget */}
        <Card title="Ngân sách & Thời hạn">
          <View style={styles.budgetRow}>
            <View style={styles.budgetItem}><Text style={styles.budgetLabel}>Ngân sách</Text><Text style={styles.budgetVal}>{fmt(JOB.budget)}</Text></View>
            <View style={styles.budgetItem}><Text style={styles.budgetLabel}>Hạn hoàn thành</Text><Text style={styles.deadlineVal}>{JOB.deadline}</Text></View>
          </View>
          <Text style={styles.bidsInfo}>👥 {JOB.bids} báo giá đã nhận · {JOB.postedAt}</Text>
        </Card>

        {/* Special */}
        <Card title="Yêu cầu đặc biệt">
          <Text style={styles.desc}>{JOB.special}</Text>
        </Card>
      </ScrollView>

      {/* Bottom */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.bidBtn} onPress={() => nav.navigate('SubmitBid', { jobId: JOB.id, budget: JOB.budget })} activeOpacity={0.85}>
          <Text style={styles.bidBtnTxt}>✏️ Gửi báo giá của bạn</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function Card({ title, children }: any) {
  return <View style={styles.card}><Text style={styles.cardTitle}>{title}</Text>{children}</View>;
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '800', color: '#1e293b', marginBottom: 10, lineHeight: 30 },
  statusBadge: { alignSelf: 'flex-start', backgroundColor: '#d1fae5', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, marginBottom: 12 },
  statusTxt: { color: '#059669', fontWeight: '700', fontSize: 13 },
  tagsRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  tag: { backgroundColor: '#ede9fe', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  tagTxt: { fontSize: 13, color: '#6366f1', fontWeight: '600' },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 14, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#1e293b', marginBottom: 12 },
  ownerRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  ownerAvatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center' },
  ownerInitials: { fontSize: 18, fontWeight: '700', color: '#fff' },
  ownerName: { fontSize: 15, fontWeight: '700', color: '#1e293b' },
  ownerMeta: { fontSize: 12, color: '#64748b', marginTop: 2 },
  address: { fontSize: 14, color: '#374151', marginBottom: 10 },
  mapPlaceholder: { height: 120, backgroundColor: '#e2e8f0', borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  mapTxt: { fontSize: 16, color: '#94a3b8' },
  desc: { fontSize: 14, color: '#374151', lineHeight: 22 },
  photoBox: { width: 80, height: 80, borderRadius: 10, backgroundColor: '#e2e8f0', alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  photoTxt: { fontSize: 11, color: '#94a3b8' },
  budgetRow: { flexDirection: 'row', gap: 16, marginBottom: 10 },
  budgetItem: { flex: 1 },
  budgetLabel: { fontSize: 12, color: '#64748b', marginBottom: 4 },
  budgetVal: { fontSize: 18, fontWeight: '800', color: '#10b981' },
  deadlineVal: { fontSize: 15, fontWeight: '700', color: '#ef4444' },
  bidsInfo: { fontSize: 13, color: '#64748b' },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', padding: 16, borderTopWidth: 1, borderTopColor: '#e2e8f0', elevation: 10 },
  bidBtn: { backgroundColor: '#6366f1', borderRadius: 24, paddingVertical: 16, alignItems: 'center', shadowColor: '#6366f1', shadowOpacity: 0.35, shadowRadius: 8, elevation: 4 },
  bidBtnTxt: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
