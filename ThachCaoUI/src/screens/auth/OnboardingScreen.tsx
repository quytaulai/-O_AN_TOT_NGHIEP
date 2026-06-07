import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Dimensions, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');
const SLIDES = [
  { id: '1', emoji: '📋', title: 'Đăng việc dễ dàng', desc: 'Mô tả công việc thạch cao cần làm, đính kèm ảnh và ngân sách. Nhận báo giá trong 1 giờ!' },
  { id: '2', emoji: '🔨', title: 'Kết nối thợ uy tín', desc: 'Nhận báo giá từ nhiều thợ có đánh giá thực tế. Xem portfolio công trình trước khi chọn.' },
  { id: '3', emoji: '🛡️', title: 'Thanh toán an toàn', desc: 'Tiền được giữ an toàn trong hệ thống Escrow. Chỉ giải phóng khi bạn xác nhận hoàn thành.' },
];

export default function OnboardingScreen() {
  const nav = useNavigation<any>();
  const [current, setCurrent] = useState(0);
  const ref = useRef<FlatList>(null);

  const next = () => {
    if (current < SLIDES.length - 1) {
      ref.current?.scrollToIndex({ index: current + 1 });
      setCurrent(current + 1);
    } else {
      nav.replace('Login');
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.skip} onPress={() => nav.replace('Login')}>
        <Text style={styles.skipTxt}>Bỏ qua</Text>
      </TouchableOpacity>

      <FlatList
        ref={ref}
        data={SLIDES}
        horizontal pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={i => i.id}
        onMomentumScrollEnd={e => setCurrent(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <View style={styles.emojiCircle}><Text style={styles.emoji}>{item.emoji}</Text></View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.desc}>{item.desc}</Text>
          </View>
        )}
      />

      <View style={styles.bottom}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View key={i} style={[styles.dot, i === current && styles.dotActive]} />
          ))}
        </View>
        <TouchableOpacity style={styles.btn} onPress={next} activeOpacity={0.85}>
          <Text style={styles.btnTxt}>{current === SLIDES.length - 1 ? 'Bắt đầu ngay 🚀' : 'Tiếp theo →'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.loginLink} onPress={() => nav.navigate('Login')}>
          <Text style={styles.loginTxt}>Đã có tài khoản? <Text style={{ color: '#6366f1', fontWeight: '700' }}>Đăng nhập</Text></Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  skip: { position: 'absolute', top: 52, right: 20, zIndex: 10 },
  skipTxt: { color: '#64748b', fontSize: 14, fontWeight: '500' },
  slide: { width, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, paddingTop: 80 },
  emojiCircle: { width: 140, height: 140, borderRadius: 70, backgroundColor: '#ede9fe', alignItems: 'center', justifyContent: 'center', marginBottom: 36, shadowColor: '#6366f1', shadowOpacity: 0.2, shadowRadius: 20, elevation: 8 },
  emoji: { fontSize: 64 },
  title: { fontSize: 26, fontWeight: '800', color: '#1e293b', textAlign: 'center', marginBottom: 16 },
  desc: { fontSize: 15, color: '#64748b', textAlign: 'center', lineHeight: 24 },
  bottom: { paddingHorizontal: 24, paddingBottom: 40 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 24 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#e2e8f0' },
  dotActive: { width: 24, backgroundColor: '#6366f1' },
  btn: { backgroundColor: '#6366f1', borderRadius: 24, paddingVertical: 16, alignItems: 'center', marginBottom: 16 },
  btnTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },
  loginLink: { alignItems: 'center' },
  loginTxt: { color: '#64748b', fontSize: 14 },
});
