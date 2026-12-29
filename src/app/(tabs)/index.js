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

import { PersonaAvatar } from '../../components/PersonaAvatar';
import { XpProgressBar } from '../../components/XpProgressBar';
import {
  getPersonaByIdFromDb,
  getUserProfile,
  getWorkoutsByPersona,
} from '../../data/repositories';
import { getHomeDialogue } from '../../domain/dialogue';
import { COLORS } from '../../theme/colors';
import { DIFFICULTY_LABELS } from '../../utils/format';

export default function TrainTabScreen() {
  const db = useSQLiteContext();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState(null);
  const [activePersona, setActivePersona] = useState(null);
  const [workouts, setWorkouts] = useState([]);

  const loadData = useCallback(async () => {
    const profile = await getUserProfile(db);
    if (!profile) {
      setLoading(false);
      return;
    }

    const [persona, personaWorkouts] = await Promise.all([
      getPersonaByIdFromDb(db, profile.activePersonaId, profile.id),
      getWorkoutsByPersona(db, profile.activePersonaId),
    ]);

    setUserProfile(profile);
    setActivePersona(persona);
    setWorkouts(personaWorkouts);
    setLoading(false);
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  if (loading || !userProfile || !activePersona) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.fitCoin} />
        <Text style={styles.loadingText}>Carregando seus treinos...</Text>
      </SafeAreaView>
    );
  }

  const quote = getHomeDialogue(activePersona, {
    lastWorkoutDate: userProfile.lastWorkoutDate,
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>Olá, {userProfile.displayName}</Text>
            <Text style={styles.subGreeting}>Pronto para o treino de hoje?</Text>
          </View>

          <View style={styles.statsGroup}>
            <View style={styles.streakBadge}>
              <MaterialCommunityIcons
                name="fire"
                size={15}
                color={COLORS.danger}
              />
              <Text style={styles.streakText}>{userProfile.currentStreak}</Text>
            </View>

            <Pressable
              onPress={() => router.push('/(tabs)/achievements')}
              style={styles.coinBadge}
            >
              <MaterialCommunityIcons
                name="circle-multiple"
                size={16}
                color={COLORS.fitCoin}
              />
              <Text style={styles.coinText}>
                {userProfile.fitCoinsBalance}
              </Text>
            </Pressable>
          </View>
        </View>

        <View
          style={[
            styles.personaHero,
            { borderColor: activePersona.accentColor },
          ]}
        >
          <View style={styles.heroTopRow}>
            <PersonaAvatar
              source={activePersona.avatar}
              size={72}
              accentColor={activePersona.accentColor}
              borderWidth={2.5}
            />
            <View style={styles.heroMeta}>
              <Text style={styles.personaLabel}>PERSONA ATIVA</Text>
              <Text style={styles.heroName}>{activePersona.name}</Text>
              <Text
                style={[
                  styles.heroStyle,
                  { color: activePersona.accentColor },
                ]}
              >
                {activePersona.subtitle} • {activePersona.style}
              </Text>
            </View>
          </View>

          <View style={styles.quoteBubble}>
            <Text style={styles.quoteText}>“{quote}”</Text>
          </View>

          <XpProgressBar
            levelInfo={userProfile.levelInfo}
            accentColor={activePersona.accentColor}
            compact
          />

          <Pressable
            onPress={() => router.push('/(tabs)/personas')}
            style={styles.switchPersonaBtn}
          >
            <MaterialCommunityIcons
              name="account-switch-outline"
              size={16}
              color={COLORS.textPrimary}
            />
            <Text style={styles.switchPersonaText}>
              Trocar ou destravar persona
            </Text>
            <MaterialCommunityIcons
              name="chevron-right"
              size={18}
              color={COLORS.textSecondary}
            />
          </Pressable>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Seus Treinos</Text>
          <Text style={styles.sectionCount}>
            {workouts.length} {workouts.length === 1 ? 'ficha' : 'fichas'}
          </Text>
        </View>

        {workouts.map((workout, index) => (
          <Pressable
            key={workout.id}
            onPress={() => router.push(`/workout/${workout.id}`)}
            style={({ pressed }) => [
              styles.workoutCard,
              pressed && styles.workoutCardPressed,
            ]}
          >
            <View style={styles.workoutTop}>
              <View
                style={[
                  styles.indexBadge,
                  { borderColor: activePersona.accentColor },
                ]}
              >
                <Text
                  style={[
                    styles.indexText,
                    { color: activePersona.accentColor },
                  ]}
                >
                  {String(index + 1).padStart(2, '0')}
                </Text>
              </View>

              <View style={styles.workoutInfo}>
                <Text style={styles.workoutTitle}>{workout.title}</Text>
                <Text style={styles.workoutDesc}>{workout.description}</Text>
              </View>

              <View
                style={[
                  styles.playCircle,
                  { backgroundColor: activePersona.accentColor },
                ]}
              >
                <MaterialCommunityIcons
                  name="play"
                  size={20}
                  color={COLORS.background}
                />
              </View>
            </View>

            <View style={styles.workoutFooter}>
              <View style={styles.metaRow}>
                <View style={styles.metaChip}>
                  <MaterialCommunityIcons
                    name="clock-outline"
                    size={13}
                    color={COLORS.textSecondary}
                  />
                  <Text style={styles.metaChipText}>
                    {workout.estimatedMinutes} min
                  </Text>
                </View>

                <View style={styles.metaChip}>
                  <MaterialCommunityIcons
                    name="format-list-checks"
                    size={13}
                    color={COLORS.textSecondary}
                  />
                  <Text style={styles.metaChipText}>
                    {workout.exerciseCount} exercícios •{' '}
                    {DIFFICULTY_LABELS[workout.difficulty] || workout.difficulty}
                  </Text>
                </View>
              </View>

              <View style={styles.rewardGroup}>
                <View style={styles.rewardItem}>
                  <MaterialCommunityIcons
                    name="circle-multiple"
                    size={13}
                    color={COLORS.fitCoin}
                  />
                  <Text style={styles.coinReward}>
                    +{workout.rewardFitCoins}
                  </Text>
                </View>
                <View style={styles.rewardItem}>
                  <MaterialCommunityIcons
                    name="lightning-bolt"
                    size={13}
                    color={COLORS.xp}
                  />
                  <Text style={styles.xpReward}>+{workout.rewardXp} XP</Text>
                </View>
              </View>
            </View>
          </Pressable>
        ))}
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
    gap: 12,
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  container: {
    padding: 20,
    paddingBottom: 32,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  subGreeting: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  streakText: {
    color: COLORS.textPrimary,
    fontWeight: '700',
    fontSize: 13,
  },
  coinBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.fitCoin,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  coinText: {
    color: COLORS.fitCoin,
    fontWeight: '800',
    fontSize: 13,
  },
  personaHero: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    gap: 12,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  heroMeta: {
    flex: 1,
    gap: 2,
  },
  personaLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 1,
  },
  heroName: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  heroStyle: {
    fontSize: 12,
    fontWeight: '600',
  },
  quoteBubble: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 12,
    padding: 12,
  },
  quoteText: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  switchPersonaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  switchPersonaText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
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
  workoutCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  workoutCardPressed: {
    backgroundColor: COLORS.surfaceElevated,
  },
  workoutTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  indexBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1.5,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indexText: {
    fontSize: 13,
    fontWeight: '800',
  },
  workoutInfo: {
    flex: 1,
    gap: 3,
  },
  workoutTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  workoutDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 17,
  },
  playCircle: {
    width: 36,
    height: 36,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  workoutFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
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
  metaChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  rewardGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rewardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  coinReward: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.fitCoin,
  },
  xpReward: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.xp,
  },
});
