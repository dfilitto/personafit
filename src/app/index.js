import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PersonaAvatar } from '../components/PersonaAvatar';
import { WorkoutPreviewCard } from '../components/WorkoutPreviewCard';
import {
  getPersonasWithStatus,
  getUserProfile,
  getWorkoutDetail,
  getWorkoutsByPersona,
  setActivePersona,
} from '../data/repositories';
import { getHomeDialogue } from '../domain/dialogue';
import { COLORS } from '../theme/colors';

export default function HomeScreen() {
  const db = useSQLiteContext();
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState(null);
  const [personas, setPersonas] = useState([]);
  const [selectedId, setSelectedId] = useState('ze_piquenique');
  const [workouts, setWorkouts] = useState([]);
  const [expandedWorkoutId, setExpandedWorkoutId] = useState(null);
  const [workoutDetailsById, setWorkoutDetailsById] = useState({});

  const loadInitialData = useCallback(async () => {
    try {
      const profile = await getUserProfile(db);
      if (!profile) {
        return;
      }

      const [loadedPersonas, initialWorkouts] = await Promise.all([
        getPersonasWithStatus(db, profile.id),
        getWorkoutsByPersona(db, profile.activePersonaId),
      ]);

      setUserProfile(profile);
      setPersonas(loadedPersonas);
      setSelectedId(profile.activePersonaId);
      setWorkouts(initialWorkouts);
    } finally {
      setLoading(false);
    }
  }, [db]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const handleSelectPersona = useCallback(
    async (persona) => {
      setSelectedId(persona.id);
      setExpandedWorkoutId(null);

      const personaWorkouts = await getWorkoutsByPersona(db, persona.id);
      setWorkouts(personaWorkouts);

      if (
        userProfile &&
        persona.isUnlocked &&
        userProfile.activePersonaId !== persona.id
      ) {
        const updatedProfile = await setActivePersona(
          db,
          userProfile.id,
          persona.id
        );
        setUserProfile(updatedProfile);
      }
    },
    [db, userProfile]
  );

  const handleToggleWorkout = useCallback(
    async (workoutId) => {
      if (expandedWorkoutId === workoutId) {
        setExpandedWorkoutId(null);
        return;
      }

      setExpandedWorkoutId(workoutId);

      if (!workoutDetailsById[workoutId]) {
        const detail = await getWorkoutDetail(db, workoutId);
        if (detail) {
          setWorkoutDetailsById((prev) => ({
            ...prev,
            [workoutId]: detail,
          }));
        }
      }
    },
    [db, expandedWorkoutId, workoutDetailsById]
  );

  if (loading || !userProfile || personas.length === 0) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.fitCoin} />
        <Text style={styles.loadingText}>Carregando fichas locais...</Text>
      </SafeAreaView>
    );
  }

  const activePersona =
    personas.find((persona) => persona.id === selectedId) || personas[0];
  const homeQuote = getHomeDialogue(activePersona, {
    lastWorkoutDate: userProfile.lastWorkoutDate,
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>PersonaFit</Text>
            <Text style={styles.subtitle}>
              Olá, {userProfile.displayName} • Nível {userProfile.levelInfo.level}
            </Text>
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
            <View style={styles.coinBadge}>
              <MaterialCommunityIcons
                name="circle-multiple"
                size={16}
                color={COLORS.fitCoin}
              />
              <Text style={styles.coinText}>
                {userProfile.fitCoinsBalance} FitCoins
              </Text>
            </View>
          </View>
        </View>

        <View
          style={[
            styles.heroCard,
            { borderColor: activePersona.accentColor },
          ]}
        >
          <View style={styles.heroHeader}>
            <PersonaAvatar
              source={activePersona.avatar}
              size={80}
              accentColor={activePersona.accentColor}
              borderWidth={2.5}
              dimmed={activePersona.comingSoon || !activePersona.isUnlocked}
            />
            <View style={styles.heroTitleGroup}>
              <View style={styles.heroNameRow}>
                <Text style={styles.heroName}>{activePersona.name}</Text>
                {activePersona.isUnlocked && (
                  <View
                    style={[
                      styles.activePill,
                      { borderColor: activePersona.accentColor },
                    ]}
                  >
                    <Text
                      style={[
                        styles.activePillText,
                        { color: activePersona.accentColor },
                      ]}
                    >
                      Ativa
                    </Text>
                  </View>
                )}
              </View>
              <Text
                style={[
                  styles.heroTagline,
                  { color: activePersona.accentColor },
                ]}
              >
                {activePersona.subtitle} • {activePersona.style}
              </Text>
              <Text style={styles.heroDifficulty}>
                Nível: {activePersona.difficulty}
              </Text>
            </View>
          </View>

          <View style={styles.quoteBubble}>
            <Text style={styles.quoteText}>“{homeQuote}”</Text>
          </View>

          <Text style={styles.psychologyText}>{activePersona.psychology}</Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Fichas de {activePersona.name}
          </Text>
          <Text style={styles.sectionMeta}>
            {workouts.length}{' '}
            {workouts.length === 1 ? 'treino' : 'treinos'}
          </Text>
        </View>

        {workouts.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Treinos em preparação</Text>
            <Text style={styles.emptyText}>
              {activePersona.name} chegará na próxima atualização (v1.1) com
              fichas de {activePersona.style}.
            </Text>
          </View>
        ) : (
          workouts.map((workout) => (
            <WorkoutPreviewCard
              key={workout.id}
              workout={workout}
              accentColor={activePersona.accentColor}
              isExpanded={expandedWorkoutId === workout.id}
              detail={workoutDetailsById[workout.id] || null}
              isLockedPersona={!activePersona.isUnlocked}
              onToggle={() => handleToggleWorkout(workout.id)}
            />
          ))
        )}

        <Text style={styles.sectionTitle}>Elenco de Personas</Text>

        {personas.map((persona) => {
          const isSelected = persona.id === activePersona.id;
          return (
            <Pressable
              key={persona.id}
              onPress={() => handleSelectPersona(persona)}
              style={[
                styles.personaCard,
                isSelected && {
                  borderColor: persona.accentColor,
                  backgroundColor: COLORS.surfaceElevated,
                },
              ]}
            >
              <PersonaAvatar
                source={persona.avatar}
                size={54}
                accentColor={isSelected ? persona.accentColor : COLORS.border}
                borderWidth={isSelected ? 2.5 : 1.5}
                dimmed={persona.comingSoon || !persona.isUnlocked}
              />
              <View style={styles.cardBody}>
                <Text style={styles.cardName}>{persona.name}</Text>
                <Text style={styles.cardMeta}>
                  {persona.subtitle} • {persona.style}
                </Text>
                {persona.workoutCount > 0 && (
                  <Text style={styles.cardWorkouts}>
                    {persona.workoutCount} fichas disponíveis
                  </Text>
                )}
              </View>
              <View style={styles.costPill}>
                {persona.isUnlocked ? (
                  <MaterialCommunityIcons
                    name="check-circle-outline"
                    size={14}
                    color={COLORS.success}
                  />
                ) : (
                  !persona.comingSoon &&
                  persona.unlockCost > 0 && (
                    <MaterialCommunityIcons
                      name="circle-multiple"
                      size={13}
                      color={COLORS.fitCoin}
                    />
                  )
                )}
                <Text style={styles.costText}>
                  {persona.comingSoon
                    ? 'Em breve'
                    : persona.isUnlocked
                      ? 'Liberada'
                      : `${persona.unlockCost}`}
                </Text>
              </View>
            </Pressable>
          );
        })}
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
    paddingBottom: 40,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
    gap: 10,
  },
  brand: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: 0.4,
  },
  subtitle: {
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
    gap: 6,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.fitCoin,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  coinText: {
    color: COLORS.fitCoin,
    fontWeight: '700',
    fontSize: 13,
  },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1.5,
    gap: 12,
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  heroTitleGroup: {
    flex: 1,
  },
  heroNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  heroName: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  activePill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  activePillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  heroTagline: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  heroDifficulty: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  quoteBubble: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 14,
    padding: 14,
  },
  quoteText: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontStyle: 'italic',
    lineHeight: 22,
  },
  psychologyText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 8,
  },
  sectionMeta: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  emptyText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  personaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  cardBody: {
    flex: 1,
  },
  cardName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  cardMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  cardWorkouts: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 3,
  },
  costPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.background,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  costText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '600',
  },
});
