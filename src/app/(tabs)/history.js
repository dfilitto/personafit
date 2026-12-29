import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  getUserProfile,
  getUserStats,
  getWorkoutHistory,
} from '../../data/repositories';
import { COLORS } from '../../theme/colors';
import { formatShortDate } from '../../utils/format';

export default function HistoryTabScreen() {
  const db = useSQLiteContext();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);

  const loadData = useCallback(async () => {
    const profile = await getUserProfile(db);
    if (!profile) {
      setLoading(false);
      return;
    }

    const [loadedStats, loadedHistory] = await Promise.all([
      getUserStats(db, profile.id),
      getWorkoutHistory(db, profile.id, 30),
    ]);

    setStats(loadedStats);
    setHistory(loadedHistory);
    setLoading(false);
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  if (loading || !stats) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.fitCoin} />
      </SafeAreaView>
    );
  }

  const weeklyRatio = Math.min(
    1,
    stats.weeklyGoalDays > 0 ? stats.weeklyWorkouts / stats.weeklyGoalDays : 0
  );
  const weeklyGoalReached = stats.weeklyWorkouts >= stats.weeklyGoalDays;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View>
          <Text style={styles.title}>Histórico</Text>
          <Text style={styles.subtitle}>
            Acompanhe sua frequência semanal e os treinos concluídos
          </Text>
        </View>

        <View style={styles.weeklyCard}>
          <View style={styles.weeklyHeader}>
            <View>
              <Text style={styles.weeklyKicker}>META DA SEMANA</Text>
              <Text style={styles.weeklyCount}>
                {stats.weeklyWorkouts} de {stats.weeklyGoalDays}{' '}
                {stats.weeklyGoalDays === 1 ? 'treino' : 'treinos'}
              </Text>
            </View>
            <Pressable
              onPress={() => router.push('/(tabs)/profile')}
              style={styles.adjustGoalBtn}
            >
              <Text style={styles.adjustGoalText}>Ajustar meta</Text>
            </Pressable>
          </View>

          <View style={styles.weeklyTrack}>
            <View
              style={[
                styles.weeklyFill,
                {
                  width: `${Math.round(weeklyRatio * 100)}%`,
                  backgroundColor: weeklyGoalReached
                    ? COLORS.success
                    : COLORS.fitCoin,
                },
              ]}
            />
          </View>

          <Text style={styles.weeklySubtext}>
            {weeklyGoalReached
              ? 'Meta semanal batida! Excelente consistência!'
              : `Faltam ${stats.weeklyGoalDays - stats.weeklyWorkouts} ${
                  stats.weeklyGoalDays - stats.weeklyWorkouts === 1
                    ? 'treino'
                    : 'treinos'
                } para cumprir sua meta desta semana.`}
          </Text>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statTile}>
            <MaterialCommunityIcons
              name="check-decagram"
              size={20}
              color={COLORS.success}
            />
            <Text style={styles.statValue}>{stats.totalWorkouts}</Text>
            <Text style={styles.statLabel}>Treinos</Text>
          </View>
          <View style={styles.statTile}>
            <MaterialCommunityIcons
              name="clock-outline"
              size={20}
              color={COLORS.xp}
            />
            <Text style={styles.statValue}>{stats.totalMinutes}m</Text>
            <Text style={styles.statLabel}>Treinados</Text>
          </View>
          <View style={styles.statTile}>
            <MaterialCommunityIcons
              name="fire"
              size={20}
              color={COLORS.danger}
            />
            <Text style={styles.statValue}>{stats.currentStreak}d</Text>
            <Text style={styles.statLabel}>Ofensiva</Text>
          </View>
          <View style={styles.statTile}>
            <MaterialCommunityIcons
              name="trophy-variant"
              size={20}
              color={COLORS.fitCoin}
            />
            <Text style={styles.statValue}>{stats.bestStreak}d</Text>
            <Text style={styles.statLabel}>Recorde</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Treinos Concluídos</Text>
          <Text style={styles.sectionCount}>
            {history.length} {history.length === 1 ? 'registro' : 'registros'}
          </Text>
        </View>

        {history.length === 0 ? (
          <View style={styles.emptyCard}>
            <MaterialCommunityIcons
              name="calendar-check-outline"
              size={30}
              color={COLORS.textMuted}
            />
            <Text style={styles.emptyTitle}>Nenhum treino concluído ainda</Text>
            <Text style={styles.emptyText}>
              Escolha uma ficha na aba Treinar e finalize sua primeira sessão
              para começar seu histórico!
            </Text>
            <Pressable
              onPress={() => router.push('/(tabs)')}
              style={styles.ctaButton}
            >
              <Text style={styles.ctaButtonText}>Ir para os Treinos</Text>
            </Pressable>
          </View>
        ) : (
          history.map((session) => (
            <View
              key={session.id}
              style={[
                styles.historyCard,
                { borderLeftColor: session.personaAccentColor },
              ]}
            >
              <View style={styles.historyHeader}>
                <View style={styles.historyTitleGroup}>
                  <Text style={styles.historyTitle}>
                    {session.workoutTitle}
                  </Text>
                  <Text style={styles.historyMeta}>
                    {session.personaName} • {formatShortDate(session.completedAt)}
                  </Text>
                </View>
                <Text style={styles.durationPill}>
                  {Math.max(1, Math.round(session.durationSeconds / 60))} min
                </Text>
              </View>

              <View style={styles.historyRewards}>
                <View style={styles.rewardBadge}>
                  <MaterialCommunityIcons
                    name="circle-multiple"
                    size={13}
                    color={COLORS.fitCoin}
                  />
                  <Text style={styles.coinText}>
                    +{session.earnedFitCoins} FitCoins
                  </Text>
                </View>
                <View style={styles.rewardBadge}>
                  <MaterialCommunityIcons
                    name="lightning-bolt"
                    size={13}
                    color={COLORS.xp}
                  />
                  <Text style={styles.xpText}>+{session.earnedXp} XP</Text>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    padding: 20,
    paddingBottom: 32,
    gap: 14,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  weeklyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  weeklyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  weeklyKicker: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.textMuted,
  },
  weeklyCount: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  adjustGoalBtn: {
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  adjustGoalText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  weeklyTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: COLORS.background,
    overflow: 'hidden',
  },
  weeklyFill: {
    height: '100%',
    borderRadius: 999,
  },
  weeklySubtext: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  statTile: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  sectionCount: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  emptyText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  ctaButton: {
    marginTop: 6,
    backgroundColor: COLORS.fitCoin,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
  },
  ctaButtonText: {
    color: COLORS.background,
    fontWeight: '800',
    fontSize: 13,
  },
  historyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 4,
    gap: 10,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  historyTitleGroup: {
    flex: 1,
    gap: 2,
  },
  historyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  historyMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  durationPill: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    backgroundColor: COLORS.background,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  historyRewards: {
    flexDirection: 'row',
    gap: 12,
  },
  rewardBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  coinText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.fitCoin,
  },
  xpText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.xp,
  },
});
