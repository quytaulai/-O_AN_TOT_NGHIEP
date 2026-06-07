import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const ROLES = [
  { id: 'homeowner', emoji: '🏠', title: 'Chủ nhà', desc: 'Tôi cần tìm thợ thạch cao cho công trình của mình', color: '#6366f1', bg: '#ede9fe' },
  { id: 'worker', emoji: '🔨', title: 'Thợ thạch cao', desc: 'Tôi muốn nhận việc và kiếm thu nhập', color: '#10b981', bg: '#d1fae5' },
];

export default function RegisterScreen() {
  const nav = useNavigation<any>();
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.header}>
        <Text style={styles.title}>Bạn là ai?</Text>
        <Text style={styles.subtitle}>Chọn loại tài khoản phù hợp với bạn</Text>
      </View>

      {ROLES.map(r => (
        <TouchableOpacity key={r.id} style={[styles.card, selected === r.id && { borderColor: r.color, borderWidth: 2.5 }]} onPress={() => setSelected(r.id)} activeOpacity={0.85}>
          <View style={[styles.iconBox, { backgroundColor: r.bg }]}>
            <Text style={styles.emoji}>{r.emoji}</Text>
          </View>
          <View style={styles.cardText}>
            <Text style={[styles.cardTitle, selected === r.id && { color: r.color }]}>{r.title}</Text>
            <Text style={styles.cardDesc}>{r.desc}</Text>
          </View>
          {selected === r.id && (
            <View style={[styles.check, { backgroundColor: r.color }]}>
              <Text style={styles.checkMark}>✓</Text>
            </View>
          )}
        </TouchableOpacity>
      ))}

      <TouchableOpacity
        style={[styles.btn, !selected && { opacity: 0.4 }]}
        disabled={!selected}
        onPress={() => nav.navigate('RegisterDetail', { role: selected })}
        activeOpacity={0.85}
      >
        <Text style={styles.btnTxt}>Tiếp tục →</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => nav.navigate('Login')} style={styles.loginRow}>
        <Text style={styles.loginTxt}>Đã có tài khoản? <Text style={styles.loginLink}>Đăng nhập</Text></Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, backgroundColor: '#f8fafc', padding: 24, paddingTop: 60 },
  header: { marginBottom: 32 },
  title: { fontSize: 30, fontWeight: '800', color: '#1e293b' },
  subtitle: { fontSize: 15, color: '#64748b', marginTop: 8 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 16, borderWidth: 1.5, borderColor: '#e2e8f0', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  iconBox: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 28 },
  cardText: { flex: 1 },
  cardTitle: { fontSize: 17, fontWeight: '700', color: '#1e293b', marginBottom: 4 },
  cardDesc: { fontSize: 13, color: '#64748b', lineHeight: 19 },
  check: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  checkMark: { color: '#fff', fontWeight: '800', fontSize: 14 },
  btn: { backgroundColor: '#6366f1', borderRadius: 24, paddingVertical: 16, alignItems: 'center', marginTop: 8, shadowColor: '#6366f1', shadowOpacity: 0.35, shadowRadius: 8, elevation: 4 },
  btnTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },
  loginRow: { alignItems: 'center', marginTop: 24 },
  loginTxt: { color: '#64748b', fontSize: 14 },
  loginLink: { color: '#6366f1', fontWeight: '700' },
});
