import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView, Alert } from 'react-native';
import { User, Briefcase, Mail, Lock, Phone } from 'lucide-react-native';
import api from '../services/api';

export default function RegisterScreen({ navigation }) {
  const [role, setRole] = useState('customer'); // 'customer' | 'contractor'
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    companyName: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    if (!formData.fullName || !formData.email || !formData.password) {
      setError('Vui lòng điền đầy đủ tên, email và mật khẩu.');
      return;
    }

    if (role === 'contractor' && !formData.companyName) {
      setError('Vui lòng nhập tên đội thầu/công ty.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const endpoint = role === 'customer' ? '/auth/register-customer' : '/auth/register-contractor';
      const payload = { ...formData };
      if (role === 'customer') {
        delete payload.companyName;
      }

      await api.post(endpoint, payload);
      
      Alert.alert('Thành công', 'Đăng ký thành công! Vui lòng đăng nhập.', [
        { text: 'OK', onPress: () => navigation.navigate('Login') }
      ]);
    } catch (err) {
      setError(err.response?.data || 'Đăng ký thất bại. Kiểm tra lại thông tin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.title}>Đăng Ký</Text>
          <Text style={styles.subtitle}>Tạo tài khoản Thạch Cao Pro ngay</Text>

          {/* Role Selection */}
          <View style={styles.roleContainer}>
            <TouchableOpacity 
              style={[styles.roleButton, role === 'customer' && styles.roleButtonActive]}
              onPress={() => setRole('customer')}
            >
              <User color={role === 'customer' ? '#fff' : '#64748b'} size={20} />
              <Text style={[styles.roleText, role === 'customer' && styles.roleTextActive]}>Tôi là Khách</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.roleButton, role === 'contractor' && styles.roleButtonActive]}
              onPress={() => setRole('contractor')}
            >
              <Briefcase color={role === 'contractor' ? '#fff' : '#64748b'} size={20} />
              <Text style={[styles.roleText, role === 'contractor' && styles.roleTextActive]}>Tôi là Thợ</Text>
            </TouchableOpacity>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {/* Form Fields */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Họ và tên</Text>
            <View style={styles.inputWrapper}>
              <User color="#64748b" size={20} style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="Nguyễn Văn A"
                value={formData.fullName}
                onChangeText={(text) => setFormData({...formData, fullName: text})}
              />
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.inputWrapper}>
              <Mail color="#64748b" size={20} style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="email@example.com"
                value={formData.email}
                onChangeText={(text) => setFormData({...formData, email: text})}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Mật khẩu</Text>
            <View style={styles.inputWrapper}>
              <Lock color="#64748b" size={20} style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="Tối thiểu 6 ký tự"
                secureTextEntry
                value={formData.password}
                onChangeText={(text) => setFormData({...formData, password: text})}
              />
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Số điện thoại (Tùy chọn)</Text>
            <View style={styles.inputWrapper}>
              <Phone color="#64748b" size={20} style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="0987654321"
                keyboardType="phone-pad"
                value={formData.phone}
                onChangeText={(text) => setFormData({...formData, phone: text})}
              />
            </View>
          </View>

          {role === 'contractor' && (
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Tên đội thầu / Công ty</Text>
              <View style={styles.inputWrapper}>
                <Briefcase color="#64748b" size={20} style={styles.icon} />
                <TextInput
                  style={styles.input}
                  placeholder="Xây Dựng ABC"
                  value={formData.companyName}
                  onChangeText={(text) => setFormData({...formData, companyName: text})}
                />
              </View>
            </View>
          )}

          <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>Đăng Ký</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.linkButton} onPress={() => navigation.navigate('Login')}>
            <Text style={styles.linkText}>Đã có tài khoản? Đăng nhập ngay</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#3b82f6',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    padding: 25,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1d4ed8',
    textAlign: 'center',
    marginBottom: 5
  },
  subtitle: {
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 20
  },
  roleContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20
  },
  roleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    backgroundColor: '#f8fafc'
  },
  roleButtonActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb'
  },
  roleText: {
    fontWeight: '600',
    color: '#64748b'
  },
  roleTextActive: {
    color: '#fff'
  },
  errorBox: {
    backgroundColor: '#fee2e2',
    padding: 10,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#ef4444',
    marginBottom: 15
  },
  errorText: {
    color: '#ef4444',
    fontSize: 14
  },
  inputContainer: {
    marginBottom: 15
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
    color: '#334155'
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    backgroundColor: '#f8fafc',
    paddingHorizontal: 10
  },
  icon: {
    marginRight: 10
  },
  input: {
    flex: 1,
    height: 45,
    color: '#0f172a'
  },
  button: {
    backgroundColor: '#2563eb',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15
  },
  btnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16
  },
  linkButton: {
    marginTop: 20,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 15
  },
  linkText: {
    color: '#2563eb',
    fontWeight: '600'
  }
});
