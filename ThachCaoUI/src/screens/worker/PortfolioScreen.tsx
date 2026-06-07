import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';

const ITEMS = [
  { id: '1', label: 'Trần phòng khách biệt thự', color: '#c7d2fe', date: '28/06/2024' },
  { id: '2', label: 'Vách ngăn văn phòng', color: '#bfdbfe', date: '15/06/2024' },
  { id: '3', label: 'Phào chỉ trang trí', color: '#bbf7d0', date: '01/06/2024' },
  { id: '4', label: 'Trần giật cấp phòng ngủ', color: '#fde68a', date: '20/05/2024' },
];

export default function PortfolioScreen() {
  const renderItem = ({ item }: any) => (
    <View style={styles.card}>
      <View style={[styles.photo, { backgroundColor: item.color }]}>
        <Text style={styles.photoLabel}>{item.label}</Text>
      </View>
      <View style={styles.cardFooter}>
        <Text style={styles.cardDesc} numberOfLines={1}>{item.label}</Text>
        <Text style={styles.cardDate}>{item.date}</Text>
      </View>
      <TouchableOpacity style={styles.deleteBtn} onPress={() => Alert.alert('Xoá ảnh', 'Bạn có chắc muốn xoá ảnh này?', [{ text: 'Huỷ' }, { text: 'Xoá', style: 'destructive' }])}>
        <Text style={styles.deleteIcon}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.intro}>
        <Text style={styles.introIcon}>📈</Text>
        <Text style={styles.introTxt}>Ảnh công trình thực tế giúp tăng tỷ lệ được chọn lên đến 3x so với hồ sơ không có portfolio</Text>
      </View>
      <FlatList
        data={ITEMS}
        numColumns={2}
        keyExtractor={i => i.id}
        contentContainerStyle={{ padding: 16 }}
        columnWrapperStyle={{ gap: 12 }}
        ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyEmoji}>🖼</Text><Text style={styles.emptyTxt}>Thêm ảnh công trình đầu tiên của bạn!</Text></View>}
        renderItem={renderItem}
      />
      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => Alert.alert('Thêm ảnh', 'Chọn ảnh từ thư viện hoặc chụp mới', [{ text: 'Huỷ' }, { text: 'Thư viện ảnh' }, { text: 'Chụp ảnh' }])} activeOpacity={0.85}>
        <Text style={styles.fabTxt}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  intro: { flexDirection: 'row', backgroundColor: '#d1fae5', padding: 14, gap: 10, alignItems: 'flex-start', marginHorizontal: 16, marginTop: 16, borderRadius: 12 },
  introIcon: { fontSize: 20 },
  introTxt: { flex: 1, fontSize: 13, color: '#065f46', lineHeight: 19, fontWeight: '500' },
  card: { flex: 1, backgroundColor: '#fff', borderRadius: 14, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 2, marginBottom: 12, position: 'relative' },
  photo: { height: 120, alignItems: 'center', justifyContent: 'flex-end', padding: 8 },
  photoLabel: { fontSize: 11, fontWeight: '700', color: '#374151', textAlign: 'center' },
  cardFooter: { padding: 10 },
  cardDesc: { fontSize: 13, fontWeight: '600', color: '#1e293b' },
  cardDate: { fontSize: 11, color: '#94a3b8', marginTop: 2 },
  deleteBtn: { position: 'absolute', top: 8, right: 8, width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(239,68,68,0.9)', alignItems: 'center', justifyContent: 'center' },
  deleteIcon: { color: '#fff', fontWeight: '900', fontSize: 12 },
  empty: { alignItems: 'center', marginTop: 60, gap: 10 },
  emptyEmoji: { fontSize: 56 },
  emptyTxt: { fontSize: 16, color: '#94a3b8', textAlign: 'center' },
  fab: { position: 'absolute', bottom: 24, right: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center', shadowColor: '#6366f1', shadowOpacity: 0.4, shadowRadius: 10, elevation: 8 },
  fabTxt: { color: '#fff', fontSize: 30, lineHeight: 34 },
});
