import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { formatDecimalBr } from '../domain/measurements';
import { COLORS } from '../theme/colors';

function formatDayMonth(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}`;
}

export function WeightEvolutionChart({
  availableMetrics = [],
  selectedMetricKey = 'weightKg',
  onSelectMetric,
  points = [],
  accentColor = COLORS.xp,
  title = 'Evolução do Peso (kg)',
}) {
  const activeMetric =
    availableMetrics.find((m) => m.key === selectedMetricKey) ||
    availableMetrics[0] ||
    null;

  const chartPoints = activeMetric ? activeMetric.chartPoints : points;
  const barColor = activeMetric ? activeMetric.color : accentColor;
  const chartTitle = activeMetric
    ? `Evolução — ${activeMetric.label}${activeMetric.unit ? ` (${activeMetric.unit})` : ''}`
    : title;

  if (!chartPoints || chartPoints.length === 0) {
    return null;
  }

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{chartTitle}</Text>
        <Text style={styles.subtitle}>
          {chartPoints.length}{' '}
          {chartPoints.length === 1 ? 'registro' : 'registros'}
        </Text>
      </View>

      {availableMetrics.length > 1 && onSelectMetric ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.selectorRow}
        >
          {availableMetrics.map((metric) => {
            const isSelected = metric.key === activeMetric?.key;
            return (
              <Pressable
                key={metric.key}
                onPress={() => onSelectMetric(metric.key)}
                style={[
                  styles.metricChip,
                  isSelected && {
                    borderColor: metric.color,
                    backgroundColor: COLORS.surfaceElevated,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.metricChipText,
                    isSelected && { color: metric.color },
                  ]}
                >
                  {metric.shortLabel}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <View style={styles.chartArea}>
        {chartPoints.map((point, index) => {
          const isLatest = index === chartPoints.length - 1;
          const barHeight = Math.round(point.heightRatio * 100);
          const numericVal = point.value ?? point.weightKg;
          return (
            <View key={point.id} style={styles.column}>
              <Text
                style={[
                  styles.valueLabel,
                  isLatest && { color: COLORS.fitCoin, fontWeight: '800' },
                ]}
              >
                {formatDecimalBr(numericVal)}
              </Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height: `${barHeight}%`,
                      backgroundColor: isLatest ? COLORS.fitCoin : barColor,
                    },
                  ]}
                />
              </View>
              <Text style={styles.dateLabel}>
                {formatDayMonth(point.recordedAt)}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  selectorRow: {
    gap: 8,
    paddingVertical: 2,
  },
  metricChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  metricChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  chartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 156,
    gap: 6,
    paddingTop: 8,
  },
  column: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
    gap: 6,
  },
  valueLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  barTrack: {
    flex: 1,
    width: '68%',
    maxWidth: 28,
    backgroundColor: COLORS.background,
    borderRadius: 8,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 8,
  },
  dateLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
});
