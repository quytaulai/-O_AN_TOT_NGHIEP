import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, ScrollView, Platform, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

export default function RegisterDetailScreen() {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const role = route.params?.role ?? 'homeowner';
  const isWorker = role === 'worker';

  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '', confirm: '', area: '' });
  const [agreed, setAgreed] = useState(false);

  const set = (key: string) => (v: string) => setForm(f => ({ ...f, [key]: v }));

  const handleRegister = () => {
    if (!form.name || !form.phone || !form.password) { Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin bắt buộc'); return; }
    if (form.password !== form.confirm) { Alert.alert('Lỗi', 'Mật khẩu xác nhận không khớp'); return; }
    if (!agreed) { Alert.alert('Lỗi', 'Vui lòng đồng ý với điều khoản dịch vụ'); return; }
    Alert.alert('Thành công! 🎉', 'Tài khoản đã được tạo. Vui lòng đăng nhập.', [{ text: 'OK', onPress: () => nav.navigate('Login') }]);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => nav.goBack()} style={styles.back}><Text style={styles.backTxt}>← Quay lại</Text></TouchableOpacity>
        <Text style={styles.title}>Tạo tài khoản</Text>
        <View style={[styles.roleBadge, { backgroundColor: isWorker ? '#d1fae5' : '#ede9fe' }]}>
          <Text style={[styles.roleLabel, { color: isWorker ? '#059669' : '#6366f1' }]}>{isWorker ? '🔨 Thợ thạch cao' : '🏠 Chủ nhà'}</Text>
        </View>

        <Field label="Họ và tên *" placeholder="Nguyễn Văn A" value={form.name} onChangeText={set('name')} />
        <Field label="Số điện thoại *" placeholder="0901 234 567" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" />
        <Field label="Email" placeholder="email@example.com" value={form.email} onChangeText={set('email')} keyboardType="email-address" />
        <Field label="Mật khẩu *" placeholder="Ít nhất 6 ký tự" value={form.password} onChangeText={set('password')} secure />
        <Field label="Xác nhận mật khẩu *" placeholder="Nhập lại mật khẩu" value={form.confirm} onChangeText={set('confirm')} secure />
        {isWorker && <Field label="Khu vực hoạt động" placeholder="VD: TP.HCM, Bình Dương" value={form.area} onChangeText={set('area')} />}

        <TouchableOpacity style={styles.checkRow} onPress={() => setAgreed(!agreed)}>
          <View style={[styles.checkbox, agreed && styles.checked]}>{agreed ? <Text style={styles.checkMark}>✓</Text> : null}</View>
          <Text style={styles.checkTxt}>Tôi đồng ý với <Text style={styles.link}>Điều khoản dịch vụ</Text> và <Text style={styles.link}>Chính sách bảo mật</Text></Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.btn, !agreed && { opacity: 0.5 }]} onPress={handleRegister} activeOpacity={0.85}>
          <Text style={styles.btnTxt}>Đăng ký ngay 🚀</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, placeholder, value, onChangeText, keyboardType, secure }: any) {
  return (
    <>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} placeholder={placeholder} value={value} onChangeText={onChangeText} keyboardType={keyboardType} secureTextEntry={secure} placeholderTextColor="#94a3b8" autoCapitalize="none" />
    </>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, backgroundColor: '#f8fafc', padding: 24, paddingTop: 52 },
  back: { marginBottom: 16 },
  backTxt: { color: '#6366f1', fontSize: 15, fontWeight: '600' },
  title: { fontSize: 26, fontWeight: '800', color: '#1e293b', marginBottom: 10 },
  roleBadge: { alignSelf: 'flex-start', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, marginBottom: 20 },
  roleLabel: { fontWeight: '700', fontSize: 13 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6, marginTop: 14 },
  input: { borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 10, padding: 14, fontSize: 15, color: '#1e293b', backgroundColor: '#fff' },
  checkRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginTop: 20 },
  checkbox: { width: 22, height: 22, borderWidth: 2, borderColor: '#e2e8f0', borderRadius: 6, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  checked: { backgroundColor: '#6366f1', borderColor: '#6366f1' },
  checkMark: { color: '#fff', fontWeight: '800', fontSize: 12 },
  checkTxt: { flex: 1, fontSize: 13, color: '#64748b', lineHeight: 20 },
  link: { color: '#6366f1', fontWeight: '600' },
  btn: { backgroundColor: '#6366f1', borderRadius: 24, paddingVertical: 16, alignItems: 'center', marginTop: 24, marginBottom: 40, shadowColor: '#6366f1', shadowOpacity: 0.35, shadowRadius: 8, elevation: 4 },
  btnTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
