import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import StarRating from './StarRating';

interface Worker {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  jobsCompleted: number;
  skills: string[];
  location: string;
}

interface WorkerCardProps {
  worker: Worker;
  onPress: () => void;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .slice(-2)
    .join('')
    .toUpperCase();
}

export default function WorkerCard({ worker, onPress }: WorkerCardProps) {
  const visibleSkills = worker.skills.slice(0, 3);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      {/* Avatar */}
      <View style={styles.avatarCircle}>
        <Text style={styles.initials}>{getInitials(worker.name)}</Text>
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {worker.name}
        </Text>

        <View style={styles.ratingRow}>
          <StarRating rating={worker.rating} size={13} />
          <Text style={styles.ratingLabel}>{worker.rating.toFixed(1)}</Text>
          <Text style={styles.jobs}>• {worker.jobsCompleted} việc</Text>
        </View>

        <View style={styles.skillsRow}>
          {visibleSkills.map((skill, idx) => (
            <View key={idx} style={styles.skillPill}>
              <Text style={styles.skillText}>{skill}</Text>
            </View>
          ))}
          {worker.skills.length > 3 && (
            <View style={styles.skillPill}>
              <Text style={styles.skillText}>+{worker.skills.length - 3}</Text>
            </View>
          )}
        </View>

        <Text style={styles.location} numberOfLines={1}>
          📍 {worker.location}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    alignItems: 'center',
  },
  avatarCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  initials: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '700',
  },
  info: {
    flex: 1,
    gap: 5,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1e293b',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1e293b',
  },
  jobs: {
    fontSize: 12,
    color: '#64748b',
  },
  skillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  skillPill: {
    backgroundColor: '#ede9fe',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  skillText: {
    fontSize: 11,
    color: '#6366f1',
    fontWeight: '600',
  },
  location: {
    fontSize: 12,
    color: '#64748b',
  },
});
