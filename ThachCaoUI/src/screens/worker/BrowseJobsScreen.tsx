import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const fmt = (n: number) => n.toLocaleString('vi-VN') + '₫';
const FILTERS = ['Tất cả', 'Trần thạch cao', 'Vách ngăn', 'Ốp tường', 'Phào chỉ', 'Sơn bả'];
const JOBS = [
  { id: '1', title: 'Trần thạch cao phòng khách 30m²', type: 'Trần thạch cao', address: 'Q.1, TP.HCM', area: 30, budget: 5000000, deadline: '15/07/2024', bids: 3, postedAt: '2 giờ trước' },
  { id: '2', title: 'Vách ngăn phòng ngủ và phòng làm việc', type: 'Vách ngăn', address: 'Q.3, TP.HCM', area: 15, budget: 3500000, deadline: '20/07/2024', bids: 5, postedAt: '5 giờ trước' },
  { id: '3', title: 'Phào chỉ trang trí phòng khách', type: 'Phào chỉ', address: 'Bình Thạnh, TP.HCM', area: 20, budget: 4000000, deadline: '25/07/2024', bids: 2, postedAt: '1 ngày trước' },
  { id: '4', title: 'Sơn bả tường toàn bộ căn hộ', type: 'Sơn bả', address: 'Tân Bình, TP.HCM', area: 65, budget: 8000000, deadline: '01/08/2024', bids: 7, postedAt: '1 ngày trước' },
  { id: '5', title: 'Vách kính kết hợp thạch cao văn phòng', type: 'Vách ngăn', address: 'Q.10, TP.HCM', area: 12, budget: 6000000, deadline: '30/07/2024', bids: 0, postedAt: '3 giờ trước' },
];

export default function BrowseJobsScreen() {
  const nav = useNavigation<any>();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Tất cả');
  const filtered = JOBS.filter(j => (filter === 'Tất cả' || j.type.includes(filter)) && (!search || j.title.toLowerCase().includes(search.toLowerCase())));

  return (
    <View style={styles.container}>
      {/* Search */}
      <View style={styles.searchBar}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput style={styles.searchInput} placeholder="Tìm kiếm công việc..." value={search} onChangeText={setSearch} placeholderTextColor="#94a3b8" />
      </View>

      {/* Filter pills */}
      <FlatList
        data={FILTERS}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={i => i}
        style={styles.filterRow}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12, gap: 8 }}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.pill, filter === item && styles.pillActive]} onPress={() => setFilter(item)}>
            <Text style={[styles.pillTxt, filter === item && styles.pillTxtActive]}>{item}</Text>
          </TouchableOpacity>
        )}
      />

      {/* Sort */}
      <View style={styles.sortRow}>
        <Text style={styles.sortTxt}>Sắp xếp:</Text>
        <TouchableOpacity style={styles.sortBtn}><Text style={styles.sortBtnTxt}>Mới nhất ▼</Text></TouchableOpacity>
        <Text style={styles.resultCount}>{filtered.length} việc</Text>
      </View>

      {/* Job list */}
      <FlatList
        data={filtered}
        keyExtractor={j => j.id}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyTxt}>🔍 Không tìm thấy việc phù hợp</Text></View>}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => nav.navigate('JobDetail', { jobId: item.id })} activeOpacity={0.85}>
            <View style={styles.cardTop}>
              <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
              <View style={styles.typeBadge}><Text style={styles.typeBadgeTxt}>{item.type}</Text></View>
            </View>
            <Text style={styles.address}>📍 {item.address}</Text>
            <View style={styles.detailRow}>
              <Text style={styles.detail}>📐 {item.area}m²</Text>
              <Text style={styles.detail}>💰 {fmt(item.budget)}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detail}>⏰ HH: {item.deadline}</Text>
              <Text style={styles.detail}>👥 {item.bids} báo giá</Text>
            </View>
            <View style={styles.cardFooter}>
              <Text style={styles.postedAt}>{item.postedAt}</Text>
              <TouchableOpacity style={styles.bidBtn} onPress={() => nav.navigate('SubmitBid', { jobId: item.id, budget: item.budget })} activeOpacity={0.85}><Text style={styles.bidBtnTxt}>Gửi báo giá</Text></TouchableOpacity>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', marginHorizontal: 16, marginTop: 12, borderRadius: 12, paddingHorizontal: 14, borderWidth: 1.5, borderColor: '#e2e8f0', gap: 8 },
  searchIcon: { fontSize: 16 },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 15, color: '#1e293b' },
  filterRow: { marginTop: 10 },
  pill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: '#f1f5f9' },
  pillActive: { backgroundColor: '#6366f1' },
  pillTxt: { fontSize: 13, fontWeight: '600', color: '#64748b' },
  pillTxtActive: { color: '#fff' },
  sortRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginBottom: 4, gap: 8 },
  sortTxt: { fontSize: 13, color: '#64748b' },
  sortBtn: { backgroundColor: '#f1f5f9', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 },
  sortBtnTxt: { fontSize: 13, color: '#374151', fontWeight: '600' },
  resultCount: { marginLeft: 'auto', fontSize: 13, color: '#94a3b8' },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 2 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 8 },
  cardTitle: { flex: 1, fontSize: 15, fontWeight: '700', color: '#1e293b' },
  typeBadge: { backgroundColor: '#ede9fe', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  typeBadgeTxt: { fontSize: 11, color: '#6366f1', fontWeight: '600' },
  address: { fontSize: 13, color: '#64748b', marginBottom: 8 },
  detailRow: { flexDirection: 'row', gap: 16, marginBottom: 6 },
  detail: { fontSize: 12, color: '#374151', fontWeight: '500' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  postedAt: { fontSize: 12, color: '#94a3b8' },
  bidBtn: { backgroundColor: '#6366f1', borderRadius: 18, paddingHorizontal: 16, paddingVertical: 8 },
  bidBtnTxt: { color: '#fff', fontSize: 13, fontWeight: '700' },
  empty: { alignItems: 'center', marginTop: 60 },
  emptyTxt: { fontSize: 16, color: '#94a3b8' },
});
