import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS } from '../theme/colors';

const DIFFICULTY_LABELS = {
  leve: 'Leve',
  moderado: 'Moderado',
  intenso: 'Intenso',
};

function formatSetPrescription(item) {
  if (item.reps) {
    return `${item.sets}×${item.reps} reps`;
  }
  if (item.durationSeconds >= 60 && item.durationSeconds % 60 === 0) {
    const minutes = item.durationSeconds / 60;
    return item.sets === 1 ? `${minutes} min` : `${item.sets}×${minutes} min`;
  }
  return `${item.sets}×${item.durationSeconds}s`;
}

export function WorkoutPreviewCard({
  workout,
  accentColor,
  isExpanded,
  detail,
  isLockedPersona,
  onToggle,
}) {
  return (
    <View
      style={[
        styles.card,
        isExpanded && { borderColor: accentColor },
      ]}
    >
      <Pressable onPress={onToggle} style={styles.headerRow}>
        <View style={styles.headerText}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{workout.title}</Text>
            {isLockedPersona && (
              <MaterialCommunityIcons
                name="lock-outline"
                size={15}
                color={COLORS.textMuted}
              />
            )}
          </View>
          <Text style={styles.description}>{workout.description}</Text>
        </View>
        <MaterialCommunityIcons
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={22}
          color={COLORS.textSecondary}
        />
      </Pressable>

      <View style={styles.metaRow}>
        <View style={styles.metaChip}>
          <MaterialCommunityIcons
            name="clock-outline"
            size={13}
            color={COLORS.textSecondary}
          />
          <Text style={styles.metaText}>{workout.estimatedMinutes} min</Text>
        </View>

        <View style={styles.metaChip}>
          <MaterialCommunityIcons
            name="dumbbell"
            size={13}
            color={COLORS.textSecondary}
          />
          <Text style={styles.metaText}>
            {workout.exerciseCount} exercícios •{' '}
            {DIFFICULTY_LABELS[workout.difficulty] || workout.difficulty}
          </Text>
        </View>

        <View style={styles.rewardRow}>
          <View style={styles.rewardChip}>
            <MaterialCommunityIcons
              name="circle-multiple"
              size={13}
              color={COLORS.fitCoin}
            />
            <Text style={styles.coinRewardText}>+{workout.rewardFitCoins}</Text>
          </View>
          <View style={styles.rewardChip}>
            <MaterialCommunityIcons
              name="lightning-bolt"
              size={13}
              color={COLORS.xp}
            />
            <Text style={styles.xpRewardText}>+{workout.rewardXp} XP</Text>
          </View>
        </View>
      </View>

      {isExpanded && detail && (
        <View style={styles.exerciseList}>
          {detail.exercises.map((item) => (
            <View key={item.id} style={styles.exerciseItem}>
              <View style={styles.exerciseHeader}>
                <View style={styles.exerciseTitleGroup}>
                  <MaterialCommunityIcons
                    name={item.exercise.media.placeholderIcon}
                    size={16}
                    color={accentColor}
                  />
                  <Text style={styles.exerciseName}>{item.exercise.name}</Text>
                </View>
                <Text style={[styles.prescription, { color: accentColor }]}>
                  {formatSetPrescription(item)}
                </Text>
              </View>
              <Text style={styles.exerciseMeta}>
                {item.exercise.muscleGroup} • Descanso {item.restSeconds}s •{' '}
                {item.exercise.equipment}
              </Text>
              <Text style={styles.personaTip}>“{item.personaTip}”</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  headerText: {
    flex: 1,
    gap: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    flexShrink: 1,
  },
  description: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 17,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.background,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  metaText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  rewardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginLeft: 'auto',
  },
  rewardChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  coinRewardText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.fitCoin,
  },
  xpRewardText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.xp,
  },
  exerciseList: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
    gap: 10,
  },
  exerciseItem: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 12,
    padding: 10,
    gap: 4,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  exerciseTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  exerciseName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    flexShrink: 1,
  },
  prescription: {
    fontSize: 12,
    fontWeight: '700',
  },
  exerciseMeta: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  personaTip: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    marginTop: 2,
  },
});
