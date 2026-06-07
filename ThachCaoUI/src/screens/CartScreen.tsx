// src/screens/CartScreen.tsx
import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';

// Placeholder data for cart items
const dummyCartItems = [
  { id: '1', name: 'Apple', quantity: 2, price: 1.5 },
  { id: '2', name: 'Bread', quantity: 1, price: 2.0 },
];

export default function CartScreen() {
  const renderItem = ({ item }: { item: typeof dummyCartItems[0] }) => (
    <View style={styles.item}>
      <Text style={styles.name}>{item.name}</Text>
      <Text style={styles.details}>Qty: {item.quantity} • ${item.price.toFixed(2)}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Cart</Text>
      <FlatList
        data={dummyCartItems}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={<Text style={styles.empty}>Your cart is empty.</Text>}
        contentContainerStyle={styles.list}
      />
      <TouchableOpacity style={styles.checkoutBtn} onPress={() => { /* TODO: navigate to checkout */ }}>
        <Text style={styles.checkoutText}>Proceed to Checkout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  list: { flexGrow: 1 },
  item: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  name: { fontSize: 18 },
  details: { color: '#555' },
  empty: { textAlign: 'center', marginTop: 20, color: '#777' },
  checkoutBtn: { backgroundColor: '#0066ff', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 12 },
  checkoutText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
