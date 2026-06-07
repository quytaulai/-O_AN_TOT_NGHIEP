import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import StatusBadge from './StatusBadge';

interface Job {
  id: string; title: string; type: string; area: number; budget: number;
  address: string; bidsCount: number; status: string; postedAt: string;
}

const fmt = (n: number) => n.toLocaleString('vi-VN') + ' ₫';

export default function JobCard({ job, onPress }: { job: Job; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.row}>
        <Text style={styles.title} numberOfLines={2}>{job.title}</Text>
        <StatusBadge status={job.status} />
      </View>
      <View style={styles.tagsRow}>
        <View style={styles.tag}><Text style={styles.tagTxt}>{job.type}</Text></View>
        <View style={styles.tag}><Text style={styles.tagTxt}>{job.area} m²</Text></View>
      </View>
      <Text style={styles.address} numberOfLines={1}>📍 {job.address}</Text>
      <View style={styles.footer}>
        <Text style={styles.budget}>{fmt(job.budget)}</Text>
        <Text style={styles.bids}>💼 {job.bidsCount} báo giá</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 6, elevation: 3 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  title: { fontSize: 15, fontWeight: '700', color: '#1e293b', flex: 1, marginRight: 8 },
  tagsRow: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  tag: { backgroundColor: '#ede9fe', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  tagTxt: { fontSize: 12, color: '#6366f1', fontWeight: '500' },
  address: { fontSize: 13, color: '#64748b', marginBottom: 10 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  budget: { fontSize: 15, fontWeight: '700', color: '#10b981' },
  bids: { fontSize: 12, color: '#64748b' },
});
