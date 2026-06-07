import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface Props {
  rating: number;
  size?: number;
  showLabel?: boolean;
  interactive?: boolean;
  onRate?: (r: number) => void;
}

export default function StarRating({ rating, size = 14, showLabel = false, interactive = false, onRate }: Props) {
  return (
    <View style={styles.row}>
      {[1, 2, 3, 4, 5].map(i => (
        <TouchableOpacity key={i} disabled={!interactive} onPress={() => onRate?.(i)} activeOpacity={0.7}>
          <Text style={{ fontSize: size, color: i <= Math.round(rating) ? '#f59e0b' : '#d1d5db' }}>
            {i <= Math.round(rating) ? '★' : '☆'}
          </Text>
        </TouchableOpacity>
      ))}
      {showLabel && <Text style={[styles.label, { fontSize: size - 2 }]}>{rating.toFixed(1)}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  label: { color: '#64748b', marginLeft: 4, fontWeight: '600' },
});
