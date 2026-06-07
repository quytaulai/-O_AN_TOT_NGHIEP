import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import StarRating from './StarRating';
import StatusBadge from './StatusBadge';

interface BidCardBid {
  workerName: string;
  workerAvatar: string;
  workerRating: number;
  price: number;
  timeline: string;
  note: string;
  status: string;
}

interface BidCardProps {
  bid: BidCardBid;
  onAccept?: () => void;
  onReject?: () => void;
  onViewProfile?: () => void;
}

function formatVND(amount: number): string {
  if (amount >= 1_000_000) {
    return (amount / 1_000_000).toFixed(1).replace('.0', '') + ' triệu đ';
  }
  return amount.toLocaleString('vi-VN') + 'đ';
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .slice(-2)
    .join('')
    .toUpperCase();
}

export default function BidCard({
  bid,
  onAccept,
  onReject,
  onViewProfile,
}: BidCardProps) {
  const showActions = bid.status === 'pending' && (onAccept || onReject);

  return (
    <View style={styles.card}>
      {/* Worker Info Row */}
      <View style={styles.workerRow}>
        <TouchableOpacity
          style={styles.avatarCircle}
          onPress={onViewProfile}
          activeOpacity={0.8}
        >
          <Text style={styles.initials}>{getInitials(bid.workerName)}</Text>
        </TouchableOpacity>

        <View style={styles.workerInfo}>
          <TouchableOpacity onPress={onViewProfile} activeOpacity={0.8}>
            <Text style={styles.workerName}>{bid.workerName}</Text>
          </TouchableOpacity>
          <StarRating rating={bid.workerRating} size={14} showLabel />
        </View>

        <View style={styles.badgeWrap}>
          <StatusBadge status={bid.status} />
        </View>
      </View>

      {/* Price & Timeline */}
      <View style={styles.detailRow}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Giá báo</Text>
          <Text style={styles.price}>{formatVND(bid.price)}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Thời gian</Text>
          <Text style={styles.detailValue}>{bid.timeline}</Text>
        </View>
      </View>

      {/* Note */}
      {bid.note ? (
        <Text style={styles.note} numberOfLines={2}>
          "{bid.note}"
        </Text>
      ) : null}

      {/* Actions */}
      {showActions && (
        <View style={styles.actionsRow}>
          {onReject && (
            <TouchableOpacity
              style={styles.rejectButton}
              onPress={onReject}
              activeOpacity={0.85}
            >
              <Text style={styles.rejectText}>Từ chối</Text>
            </TouchableOpacity>
          )}
          {onAccept && (
            <TouchableOpacity
              style={styles.acceptButton}
              onPress={onAccept}
              activeOpacity={0.85}
            >
              <Text style={styles.acceptText}>Chấp nhận</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  workerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  initials: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  workerInfo: {
    flex: 1,
    gap: 3,
  },
  workerName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1e293b',
  },
  badgeWrap: {
    alignSelf: 'flex-start',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  detailItem: {
    flex: 1,
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 11,
    color: '#64748b',
    marginBottom: 3,
  },
  price: {
    fontSize: 17,
    fontWeight: '700',
    color: '#6366f1',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  divider: {
    width: 1,
    height: 36,
    backgroundColor: '#e2e8f0',
    marginHorizontal: 8,
  },
  note: {
    fontSize: 13,
    color: '#64748b',
    fontStyle: 'italic',
    marginBottom: 14,
    lineHeight: 19,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  rejectButton: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: '#ef4444',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  rejectText: {
    color: '#ef4444',
    fontSize: 14,
    fontWeight: '600',
  },
  acceptButton: {
    flex: 1,
    backgroundColor: '#6366f1',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  acceptText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
});
