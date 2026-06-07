import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const SKILLS = ['Trần thạch cao', 'Vách ngăn', 'Phào chỉ', 'Sơn bả', 'Ốp tường'];
const PORTFOLIO = [{ label: 'Trần phòng khách', color: '#c7d2fe' }, { label: 'Vách ngăn văn phòng', color: '#bfdbfe' }, { label: 'Phào chỉ biệt thự', color: '#bbf7d0' }];
const REVIEWS = [
  { name: 'Trần T. B.', rating: 5, date: '28/06/2024', comment: 'Thợ làm rất chuyên nghiệp, sạch sẽ, đúng hẹn. Rất hài lòng!' },
  { name: 'Lê V. C.', rating: 4, date: '20/06/2024', comment: 'Làm việc nhanh, gọn. Sẽ thuê lại lần sau.' },
  { name: 'Nguyễn T. D.', rating: 5, date: '10/06/2024', comment: 'Tay nghề cao, chỉnh chu từng chi tiết nhỏ.' },
];

export default function WorkerPublicProfileScreen() {
  const nav = useNavigation<any>();
  return (
    <View style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.avatar}><Text style={styles.avatarTxt}>NT</Text></View>
          <Text style={styles.name}>Nguyễn Văn Thợ</Text>
          <Text style={styles.location}>📍 TP.HCM</Text>
          <View style={styles.statsRow}>
            <View style={styles.stat}><Text style={styles.statVal}>⭐ 4.9</Text><Text style={styles.statLabel}>Đánh giá</Text></View>
            <View style={styles.divider} />
            <View style={styles.stat}><Text style={styles.statVal}>52</Text><Text style={styles.statLabel}>Việc xong</Text></View>
            <View style={styles.divider} />
            <View style={styles.stat}><Text style={styles.statVal}>5 năm</Text><Text style={styles.statLabel}>Kinh nghiệm</Text></View>
          </View>
        </View>

        <View style={styles.body}>
          {/* Escrow banner */}
          <View style={styles.escrow}><Text style={styles.escrowIcon}>🛡️</Text><Text style={styles.escrowTxt}>Thanh toán được bảo vệ bởi Escrow – an toàn 100%</Text></View>

          {/* About */}
          <Section title="Giới thiệu">
            <Text style={styles.aboutTxt}>Tôi có 5 năm kinh nghiệm thi công thạch cao các loại: trần phẳng, trần giật cấp, vách ngăn, phào chỉ. Đã hoàn thành 50+ công trình tại TP.HCM và các tỉnh lân cận. Cam kết chất lượng, đúng tiến độ, bảo hành 12 tháng.</Text>
          </Section>

          {/* Skills */}
          <Section title="Kỹ năng">
            <View style={styles.skills}>
              {SKILLS.map(s => <View key={s} style={styles.skillPill}><Text style={styles.skillTxt}>{s}</Text></View>)}
            </View>
          </Section>

          {/* Portfolio */}
          <Section title="Portfolio công trình">
            <View style={styles.portfolio}>
              {PORTFOLIO.map(p => (
                <View key={p.label} style={[styles.portfolioItem, { backgroundColor: p.color }]}>
                  <Text style={styles.portfolioLabel}>{p.label}</Text>
                </View>
              ))}
            </View>
          </Section>

          {/* Reviews */}
          <Section title="Đánh giá gần đây">
            {REVIEWS.map((r, i) => (
              <View key={i} style={styles.reviewCard}>
                <View style={styles.reviewTop}>
                  <View style={styles.reviewAvatar}><Text style={styles.reviewAvatarTxt}>{r.name[0]}</Text></View>
                  <View style={styles.reviewInfo}>
                    <Text style={styles.reviewName}>{r.name}</Text>
                    <Text style={styles.reviewDate}>{r.date}</Text>
                  </View>
                  <Text style={styles.reviewStars}>{'⭐'.repeat(r.rating)}</Text>
                </View>
                <Text style={styles.reviewComment}>{r.comment}</Text>
              </View>
            ))}
          </Section>
        </View>
      </ScrollView>

      {/* Sticky bottom */}
      <View style={styles.bottom}>
        <TouchableOpacity style={styles.chatBtn} onPress={() => nav.navigate('Chat', { screen: 'ChatDetail' })} activeOpacity={0.85}><Text style={styles.chatBtnTxt}>💬 Nhắn tin</Text></TouchableOpacity>
        <TouchableOpacity style={styles.acceptBtn} onPress={() => nav.navigate('Contract')} activeOpacity={0.85}><Text style={styles.acceptBtnTxt}>✓ Chấp nhận báo giá</Text></TouchableOpacity>
      </View>
    </View>
  );
}

function Section({ title, children }: any) {
  return <View style={styles.section}><Text style={styles.sectionTitle}>{title}</Text>{children}</View>;
}

const styles = StyleSheet.create({
  hero: { backgroundColor: '#6366f1', alignItems: 'center', paddingTop: 60, paddingBottom: 28, paddingHorizontal: 20 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center', marginBottom: 12, borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)' },
  avatarTxt: { fontSize: 28, fontWeight: '800', color: '#fff' },
  name: { fontSize: 22, fontWeight: '800', color: '#fff' },
  location: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4, marginBottom: 16 },
  statsRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 16, paddingVertical: 14, paddingHorizontal: 24, gap: 20 },
  stat: { alignItems: 'center', flex: 1 },
  statVal: { fontSize: 16, fontWeight: '800', color: '#fff' },
  statLabel: { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  divider: { width: 1, backgroundColor: 'rgba(255,255,255,0.3)' },
  body: { padding: 20 },
  escrow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#d1fae5', borderRadius: 10, padding: 12, gap: 8, marginBottom: 20 },
  escrowIcon: { fontSize: 20 },
  escrowTxt: { flex: 1, fontSize: 12, color: '#065f46', fontWeight: '500' },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#1e293b', marginBottom: 12 },
  aboutTxt: { fontSize: 14, color: '#374151', lineHeight: 22 },
  skills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  skillPill: { backgroundColor: '#ede9fe', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  skillTxt: { color: '#6366f1', fontSize: 13, fontWeight: '600' },
  portfolio: { flexDirection: 'row', gap: 10 },
  portfolioItem: { flex: 1, height: 80, borderRadius: 12, alignItems: 'center', justifyContent: 'center', padding: 8 },
  portfolioLabel: { fontSize: 11, fontWeight: '600', color: '#374151', textAlign: 'center' },
  reviewCard: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 10, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  reviewTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 10 },
  reviewAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center' },
  reviewAvatarTxt: { color: '#fff', fontWeight: '700', fontSize: 14 },
  reviewInfo: { flex: 1 },
  reviewName: { fontSize: 14, fontWeight: '700', color: '#1e293b' },
  reviewDate: { fontSize: 12, color: '#94a3b8' },
  reviewStars: { fontSize: 12 },
  reviewComment: { fontSize: 13, color: '#64748b', lineHeight: 20 },
  bottom: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', flexDirection: 'row', padding: 16, gap: 12, borderTopWidth: 1, borderTopColor: '#e2e8f0', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 10, elevation: 10 },
  chatBtn: { flex: 1, borderWidth: 2, borderColor: '#6366f1', borderRadius: 24, paddingVertical: 14, alignItems: 'center' },
  chatBtnTxt: { color: '#6366f1', fontWeight: '700', fontSize: 15 },
  acceptBtn: { flex: 2, backgroundColor: '#6366f1', borderRadius: 24, paddingVertical: 14, alignItems: 'center' },
  acceptBtnTxt: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
