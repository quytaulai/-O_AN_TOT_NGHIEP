import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const STATUS_MAP: Record<string, { color: string; label: string }> = {
  open:            { color: '#10b981', label: 'Đang tìm thợ' },
  in_progress:     { color: '#f59e0b', label: 'Đang thi công' },
  completed:       { color: '#6366f1', label: 'Hoàn thành' },
  cancelled:       { color: '#ef4444', label: 'Đã huỷ' },
  pending:         { color: '#f59e0b', label: 'Chờ phản hồi' },
  accepted:        { color: '#10b981', label: 'Được chọn' },
  rejected:        { color: '#ef4444', label: 'Từ chối' },
  pending_payment: { color: '#f59e0b', label: 'Chờ thanh toán' },
  active:          { color: '#10b981', label: 'Đang thực hiện' },
  disputed:        { color: '#ef4444', label: 'Tranh chấp' },
};

export default function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_MAP[status] ?? { color: '#94a3b8', label: status };
  return (
    <View style={[styles.badge, { backgroundColor: cfg.color + '22' }]}>
      <Text style={[styles.text, { color: cfg.color }]}>{cfg.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, alignSelf: 'flex-start' },
  text: { fontSize: 12, fontWeight: '600' },
});
