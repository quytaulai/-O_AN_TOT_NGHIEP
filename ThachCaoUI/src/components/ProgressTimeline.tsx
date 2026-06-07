import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Stage {
  stage: number;
  label: string;
  percentage: number;
  note: string;
  updatedAt: string;
  completed: boolean;
}

interface ProgressTimelineProps {
  stages: Stage[];
}

function formatDate(isoDate: string): string {
  if (!isoDate) return '';
  const d = new Date(isoDate);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
}

export default function ProgressTimeline({ stages }: ProgressTimelineProps) {
  return (
    <View style={styles.container}>
      {stages.map((stage, index) => {
        const isLast = index === stages.length - 1;
        return (
          <View key={stage.stage} style={styles.stageRow}>
            {/* Left: indicator + connector */}
            <View style={styles.indicatorCol}>
              <View
                style={[
                  styles.circle,
                  stage.completed ? styles.circleCompleted : styles.circlePending,
                ]}
              >
                {stage.completed ? (
                  <Text style={styles.checkmark}>✓</Text>
                ) : (
                  <Text style={styles.stageNum}>{stage.stage}</Text>
                )}
              </View>
              {!isLast && (
                <View
                  style={[
                    styles.connector,
                    stage.completed ? styles.connectorCompleted : styles.connectorPending,
                  ]}
                />
              )}
            </View>

            {/* Right: content */}
            <View style={styles.content}>
              <View style={styles.labelRow}>
                <Text
                  style={[
                    styles.stageLabel,
                    stage.completed && styles.stageLabelCompleted,
                  ]}
                >
                  {stage.label}
                </Text>
                <Text style={styles.percentText}>{stage.percentage}%</Text>
              </View>

              {/* Progress bar */}
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${stage.percentage}%` as any,
                      backgroundColor: stage.completed ? '#10b981' : '#6366f1',
                    },
                  ]}
                />
              </View>

              {stage.note ? (
                <Text style={styles.note} numberOfLines={2}>
                  {stage.note}
                </Text>
              ) : null}

              {stage.updatedAt ? (
                <Text style={styles.date}>{formatDate(stage.updatedAt)}</Text>
              ) : null}

              <View style={styles.spacer} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingLeft: 4,
  },
  stageRow: {
    flexDirection: 'row',
  },
  indicatorCol: {
    alignItems: 'center',
    marginRight: 14,
    width: 28,
  },
  circle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleCompleted: {
    backgroundColor: '#10b981',
  },
  circlePending: {
    borderWidth: 2,
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc',
  },
  checkmark: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  stageNum: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '600',
  },
  connector: {
    flex: 1,
    width: 2,
    minHeight: 20,
    marginVertical: 2,
  },
  connectorCompleted: {
    backgroundColor: '#10b981',
  },
  connectorPending: {
    backgroundColor: '#e2e8f0',
  },
  content: {
    flex: 1,
    paddingTop: 4,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  stageLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    flex: 1,
  },
  stageLabelCompleted: {
    color: '#1e293b',
  },
  percentText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#6366f1',
    marginLeft: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#e2e8f0',
    borderRadius: 3,
    marginBottom: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  note: {
    fontSize: 12,
    color: '#64748b',
    lineHeight: 18,
    marginBottom: 4,
  },
  date: {
    fontSize: 11,
    color: '#94a3b8',
    marginBottom: 4,
  },
  spacer: {
    height: 16,
  },
});
