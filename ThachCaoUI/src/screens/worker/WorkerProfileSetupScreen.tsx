import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const AREAS = ['TP.HCM', 'Hà Nội', 'Bình Dương', 'Đồng Nai', 'Long An', 'Cần Thơ'];
const SKILLS = ['Trần thạch cao', 'Vách ngăn', 'Ốp tường', 'Phào chỉ', 'Sơn bả', 'Khung xương'];
const VERIFY_STATUS = 'verified'; // 'unverified' | 'pending' | 'verified'
const VERIFY_MAP: Record<string, { label: string; color: string; bg: string }> = {
  unverified: { label: 'Chưa xác minh', color: '#94a3b8', bg: '#f1f5f9' },
  pending: { label: '⏳ Đang xét duyệt', color: '#d97706', bg: '#fef3c7' },
  verified: { label: '✅ Đã xác minh', color: '#059669', bg: '#d1fae5' },
};

export default function WorkerProfileSetupScreen() {
  const nav = useNavigation<any>();
  const [form, setForm] = useState({ name: 'Nguyễn Văn Thợ', bio: 'Tôi có 5 năm kinh nghiệm thi công thạch cao các loại...', experience: '5', phone: '0912345678' });
  const [selectedAreas, setSelectedAreas] = useState<string[]>(['TP.HCM', 'Bình Dương']);
  const [selectedSkills, setSelectedSkills] = useState<string[]>(['Trần thạch cao', 'Vách ngăn']);
  const set = (k: string) => (v: string) => setForm(f => ({ ...f, [k]: v }));
  const toggleArr = (arr: string[], setArr: any, item: string) => setArr((a: string[]) => a.includes(item) ? a.filter(x => x !== item) : [...a, item]);
  const verify = VERIFY_MAP[VERIFY_STATUS];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Avatar */}
      <View style={styles.avatarSection}>
        <View style={styles.avatar}><Text style={styles.avatarTxt}>NT</Text></View>
        <TouchableOpacity style={styles.changeAvatarBtn}><Text style={styles.changeAvatarTxt}>📷 Thay đổi ảnh</Text></TouchableOpacity>
      </View>

      {/* Form */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Thông tin cá nhân</Text>
        <Field label="Họ tên" value={form.name} onChangeText={set('name')} />
        <Field label="Giới thiệu bản thân" value={form.bio} onChangeText={set('bio')} multiline />
        <Field label="Năm kinh nghiệm" value={form.experience} onChangeText={set('experience')} keyboard="numeric" />
        <Field label="Số điện thoại" value={form.phone} onChangeText={set('phone')} keyboard="phone-pad" />
      </View>

      {/* Areas */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Khu vực hoạt động</Text>
        <View style={styles.pills}>
          {AREAS.map(a => (
            <TouchableOpacity key={a} style={[styles.pill, selectedAreas.includes(a) && styles.pillActive]} onPress={() => toggleArr(AREAS, setSelectedAreas, a)} activeOpacity={0.8}>
              <Text style={[styles.pillTxt, selectedAreas.includes(a) && styles.pillTxtActive]}>{a}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Skills */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Kỹ năng chuyên môn</Text>
        <View style={styles.pills}>
          {SKILLS.map(s => (
            <TouchableOpacity key={s} style={[styles.pill, selectedSkills.includes(s) && styles.pillSkillActive]} onPress={() => toggleArr(SKILLS, setSelectedSkills, s)} activeOpacity={0.8}>
              <Text style={[styles.pillTxt, selectedSkills.includes(s) && styles.pillTxtActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Verify */}
      <View style={styles.section}>
        <View style={styles.verifyHeader}>
          <Text style={styles.sectionTitle}>Xác minh danh tính</Text>
          <View style={[styles.verifyBadge, { backgroundColor: verify.bg }]}>
            <Text style={[styles.verifyBadgeTxt, { color: verify.color }]}>{verify.label}</Text>
          </View>
        </View>
        {(['CCCD Mặt trước', 'CCCD Mặt sau', 'Chứng chỉ nghề (tuỳ chọn)'] as string[]).map(doc => (
          <TouchableOpacity key={doc} style={styles.uploadBox} activeOpacity={0.8}>
            <Text style={styles.uploadIcon}>📎</Text>
            <Text style={styles.uploadTxt}>{doc}</Text>
            <Text style={styles.uploadHint}>Nhấn để tải lên</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Links */}
      <View style={styles.linksRow}>
        <TouchableOpacity style={styles.linkBtn} onPress={() => nav.navigate('Portfolio')} activeOpacity={0.85}><Text style={styles.linkBtnTxt}>🖼 Portfolio của tôi</Text></TouchableOpacity>
        <TouchableOpacity style={styles.linkBtn} onPress={() => nav.navigate('MyReviews')} activeOpacity={0.85}><Text style={styles.linkBtnTxt}>⭐ Đánh giá của tôi</Text></TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.saveBtn} activeOpacity={0.85}>
        <Text style={styles.saveBtnTxt}>💾 Lưu thay đổi</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function Field({ label, value, onChangeText, multiline, keyboard }: any) {
  return (
    <>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput style={[styles.input, multiline && { minHeight: 80, textAlignVertical: 'top' }]} value={value} onChangeText={onChangeText} multiline={multiline} keyboardType={keyboard} placeholderTextColor="#94a3b8" />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  avatarSection: { alignItems: 'center', paddingVertical: 24, backgroundColor: '#6366f1' },
  avatar: { width: 90, height: 90, borderRadius: 45, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center', marginBottom: 12, borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)' },
  avatarTxt: { fontSize: 32, fontWeight: '900', color: '#fff' },
  changeAvatarBtn: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8 },
  changeAvatarTxt: { color: '#fff', fontWeight: '600', fontSize: 13 },
  section: { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 16, borderRadius: 14, padding: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1e293b', marginBottom: 14 },
  fieldLabel: { fontSize: 12, fontWeight: '600', color: '#64748b', marginBottom: 6, marginTop: 10 },
  input: { borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 10, padding: 12, fontSize: 14, color: '#1e293b', backgroundColor: '#f8fafc' },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, borderColor: '#e2e8f0', backgroundColor: '#f8fafc' },
  pillActive: { backgroundColor: '#6366f1', borderColor: '#6366f1' },
  pillSkillActive: { backgroundColor: '#10b981', borderColor: '#10b981' },
  pillTxt: { fontSize: 13, fontWeight: '600', color: '#64748b' },
  pillTxtActive: { color: '#fff' },
  verifyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  verifyBadge: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  verifyBadgeTxt: { fontSize: 12, fontWeight: '700' },
  uploadBox: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#f8fafc', borderRadius: 10, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#e2e8f0' },
  uploadIcon: { fontSize: 20 },
  uploadTxt: { flex: 1, fontSize: 14, color: '#374151', fontWeight: '500' },
  uploadHint: { fontSize: 11, color: '#94a3b8' },
  linksRow: { flexDirection: 'row', gap: 12, marginHorizontal: 16, marginTop: 16 },
  linkBtn: { flex: 1, backgroundColor: '#ede9fe', borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  linkBtnTxt: { color: '#6366f1', fontWeight: '700', fontSize: 13 },
  saveBtn: { marginHorizontal: 16, marginTop: 16, backgroundColor: '#6366f1', borderRadius: 24, paddingVertical: 16, alignItems: 'center', shadowColor: '#6366f1', shadowOpacity: 0.35, shadowRadius: 8, elevation: 4 },
  saveBtnTxt: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
