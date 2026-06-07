import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Props { value: string | number; label: string; color: string; icon?: string; }

export default function StatCard({ value, label, color, icon }: Props) {
  return (
    <View style={[styles.card, { backgroundColor: color }]}>
      {icon ? <Text style={styles.icon}>{icon}</Text> : null}
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: 12, padding: 14, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 6, elevation: 3, minHeight: 80 },
  icon: { fontSize: 20, marginBottom: 4 },
  value: { fontSize: 24, fontWeight: '800', color: '#fff' },
  label: { fontSize: 11, color: '#fff', marginTop: 2, opacity: 0.9, textAlign: 'center' },
});
