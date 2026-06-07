import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface Props { title: string; onSeeAll?: () => void; }

export default function SectionHeader({ title, onSeeAll }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.title}>{title}</Text>
      {onSeeAll ? (
        <TouchableOpacity onPress={onSeeAll}>
          <Text style={styles.link}>Xem tất cả →</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 17, fontWeight: '700', color: '#1e293b' },
  link: { fontSize: 13, color: '#6366f1', fontWeight: '500' },
});
