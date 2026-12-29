import { StyleSheet, Text, View } from 'react-native';

import { COLORS } from '../theme/colors';

export function XpProgressBar({ levelInfo, accentColor = COLORS.xp, compact = false }) {
  if (!levelInfo) {
    return null;
  }

  const percent = Math.min(100, Math.max(0, Math.round(levelInfo.progress * 100)));

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={[styles.levelText, compact && styles.levelTextCompact]}>
          Nível {levelInfo.level}
        </Text>
        <Text style={styles.xpText}>
          {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP
        </Text>
      </View>
      <View style={[styles.track, compact && styles.trackCompact]}>
        <View
          style={[
            styles.fill,
            { width: `${percent}%`, backgroundColor: accentColor },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  levelText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  levelTextCompact: {
    fontSize: 12,
  },
  xpText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  track: {
    height: 8,
    borderRadius: 999,
    backgroundColor: COLORS.background,
    overflow: 'hidden',
  },
  trackCompact: {
    height: 6,
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
});
