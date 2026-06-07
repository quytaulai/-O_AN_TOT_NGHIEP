import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, ScrollView, Platform, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen() {
  const nav = useNavigation<any>();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = () => {
    if (!email || !password) { Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin'); return; }
    Alert.alert('Chọn vai trò (Demo)', 'Bạn muốn đăng nhập với vai trò nào?', [
      { text: '🏠 Chủ nhà', onPress: () => login('homeowner', { id: '1', name: 'Nguyễn Văn A', email, phone: '0901234567', avatar: '' }, 'token-demo') },
      { text: '🔨 Thợ thạch cao', onPress: () => login('worker', { id: '2', name: 'Trần Minh Thợ', email, phone: '0912345678', avatar: '' }, 'token-demo') },
    ]);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View style={styles.logo}><Text style={styles.logoTxt}>TC</Text></View>
          <Text style={styles.title}>Đăng nhập</Text>
          <Text style={styles.subtitle}>Chào mừng trở lại ThachCao Pro!</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Số điện thoại / Email</Text>
          <TextInput style={styles.input} placeholder="Nhập SĐT hoặc Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholderTextColor="#94a3b8" />

          <Text style={styles.label}>Mật khẩu</Text>
          <View style={styles.pwdRow}>
            <TextInput style={[styles.input, { flex: 1, marginBottom: 0 }]} placeholder="Nhập mật khẩu" value={password} onChangeText={setPassword} secureTextEntry={!showPwd} placeholderTextColor="#94a3b8" />
            <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPwd(!showPwd)}>
              <Text style={styles.eyeTxt}>{showPwd ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => nav.navigate('ForgotPassword')} style={styles.forgotRow}>
            <Text style={styles.forgotTxt}>Quên mật khẩu?</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.loginBtn} onPress={handleLogin} activeOpacity={0.85}>
            <Text style={styles.loginBtnTxt}>Đăng nhập</Text>
          </TouchableOpacity>

          <View style={styles.dividerRow}>
            <View style={styles.line} /><Text style={styles.orTxt}>hoặc</Text><View style={styles.line} />
          </View>

          <TouchableOpacity style={styles.googleBtn} activeOpacity={0.85}>
            <Text style={styles.googleTxt}>🌐  Đăng nhập với Google</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.registerRow} onPress={() => nav.navigate('Register')}>
          <Text style={styles.registerTxt}>Chưa có tài khoản? <Text style={styles.registerLink}>Đăng ký ngay</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, backgroundColor: '#f8fafc', padding: 24 },
  header: { alignItems: 'center', marginTop: 40, marginBottom: 36 },
  logo: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center', marginBottom: 16, shadowColor: '#6366f1', shadowOpacity: 0.4, shadowRadius: 12, elevation: 6 },
  logoTxt: { fontSize: 26, fontWeight: '900', color: '#fff' },
  title: { fontSize: 26, fontWeight: '800', color: '#1e293b' },
  subtitle: { fontSize: 14, color: '#64748b', marginTop: 6 },
  form: { backgroundColor: '#fff', borderRadius: 16, padding: 20, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6, marginTop: 14 },
  input: { borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 10, padding: 14, fontSize: 15, color: '#1e293b', backgroundColor: '#f8fafc', marginBottom: 4 },
  pwdRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  eyeBtn: { padding: 14, borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 10, backgroundColor: '#f8fafc' },
  eyeTxt: { fontSize: 16 },
  forgotRow: { alignItems: 'flex-end', marginVertical: 8 },
  forgotTxt: { color: '#6366f1', fontSize: 13, fontWeight: '600' },
  loginBtn: { backgroundColor: '#6366f1', borderRadius: 24, paddingVertical: 16, alignItems: 'center', marginTop: 8, shadowColor: '#6366f1', shadowOpacity: 0.35, shadowRadius: 8, elevation: 4 },
  loginBtnTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 20 },
  line: { flex: 1, height: 1, backgroundColor: '#e2e8f0' },
  orTxt: { color: '#94a3b8', fontSize: 13 },
  googleBtn: { borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 24, paddingVertical: 14, alignItems: 'center', backgroundColor: '#fff' },
  googleTxt: { fontSize: 15, fontWeight: '600', color: '#374151' },
  registerRow: { alignItems: 'center', marginTop: 24 },
  registerTxt: { fontSize: 14, color: '#64748b' },
  registerLink: { color: '#6366f1', fontWeight: '700' },
});
