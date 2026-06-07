import React, { useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, ScrollView, Platform, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function ForgotPasswordScreen() {
  const nav = useNavigation<any>();
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const inputs = useRef<any[]>([]);

  const handleOtp = (val: string, idx: number) => {
    const next = [...otp]; next[idx] = val.slice(-1);
    setOtp(next);
    if (val && idx < 5) inputs.current[idx + 1]?.focus();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={() => nav.goBack()} style={styles.back}><Text style={styles.backTxt}>← Quay lại</Text></TouchableOpacity>
        <Text style={styles.title}>Quên mật khẩu</Text>

        {step === 1 ? (
          <>
            <Text style={styles.desc}>Nhập số điện thoại để nhận mã OTP đặt lại mật khẩu.</Text>
            <Text style={styles.label}>Số điện thoại</Text>
            <TextInput style={styles.input} placeholder="0901 234 567" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholderTextColor="#94a3b8" />
            <TouchableOpacity style={styles.btn} onPress={() => { if (!phone) { Alert.alert('Vui lòng nhập số điện thoại'); return; } setStep(2); }} activeOpacity={0.85}>
              <Text style={styles.btnTxt}>Gửi mã OTP</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.desc}>Nhập mã OTP đã gửi đến <Text style={{ fontWeight: '700', color: '#6366f1' }}>{phone}</Text></Text>
            <View style={styles.otpRow}>
              {otp.map((v, i) => (
                <TextInput key={i} ref={r => inputs.current[i] = r} style={styles.otpBox} value={v} onChangeText={t => handleOtp(t, i)} keyboardType="number-pad" maxLength={1} textAlign="center" />
              ))}
            </View>
            <Text style={styles.label}>Mật khẩu mới</Text>
            <TextInput style={styles.input} placeholder="Ít nhất 6 ký tự" value={newPwd} onChangeText={setNewPwd} secureTextEntry placeholderTextColor="#94a3b8" />
            <Text style={styles.label}>Xác nhận mật khẩu</Text>
            <TextInput style={styles.input} placeholder="Nhập lại mật khẩu mới" value={confirmPwd} onChangeText={setConfirmPwd} secureTextEntry placeholderTextColor="#94a3b8" />
            <TouchableOpacity style={styles.btn} onPress={() => { Alert.alert('Thành công!', 'Mật khẩu đã được đặt lại.', [{ text: 'OK', onPress: () => nav.navigate('Login') }]); }} activeOpacity={0.85}>
              <Text style={styles.btnTxt}>Đặt lại mật khẩu</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, backgroundColor: '#f8fafc', padding: 24, paddingTop: 52 },
  back: { marginBottom: 16 },
  backTxt: { color: '#6366f1', fontSize: 15, fontWeight: '600' },
  title: { fontSize: 26, fontWeight: '800', color: '#1e293b', marginBottom: 8 },
  desc: { fontSize: 14, color: '#64748b', lineHeight: 22, marginBottom: 24 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6, marginTop: 14 },
  input: { borderWidth: 1.5, borderColor: '#e2e8f0', borderRadius: 10, padding: 14, fontSize: 15, color: '#1e293b', backgroundColor: '#fff' },
  otpRow: { flexDirection: 'row', gap: 10, justifyContent: 'center', marginVertical: 20 },
  otpBox: { width: 46, height: 56, borderWidth: 2, borderColor: '#e2e8f0', borderRadius: 10, fontSize: 22, fontWeight: '700', color: '#1e293b', backgroundColor: '#fff' },
  btn: { backgroundColor: '#6366f1', borderRadius: 24, paddingVertical: 16, alignItems: 'center', marginTop: 24, shadowColor: '#6366f1', shadowOpacity: 0.35, shadowRadius: 8, elevation: 4 },
  btnTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
