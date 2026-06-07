// src/screens/ProductListScreen.tsx
import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';

const mockProducts = [
  { id: '1', name: 'Plaster Block A' },
  { id: '2', name: 'Plaster Block B' },
];

export default function ProductListScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Products</Text>
      <FlatList
        data={mockProducts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <Text style={styles.item}>{item.name}</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 12 },
  item: { fontSize: 18, paddingVertical: 8 },
});
