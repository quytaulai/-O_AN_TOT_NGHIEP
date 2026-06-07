import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function EscrowBanner() {
  return (
    <View style={styles.banner}>
      <Text style={styles.shield}>🛡️</Text>
      <Text style={styles.text}>Tiền được bảo vệ bởi hệ thống Escrow – chỉ giải phóng khi bạn xác nhận hoàn thành</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#d1fae5', borderRadius: 10, padding: 12, gap: 8, marginVertical: 8 },
  shield: { fontSize: 20 },
  text: { flex: 1, fontSize: 12, color: '#065f46', fontWeight: '500', lineHeight: 18 },
});
