import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ExerciseMediaCard } from '../../components/ExerciseMediaCard';
import { ExerciseStepGuide } from '../../components/ExerciseStepGuide';
import { PersonaAvatar } from '../../components/PersonaAvatar';
import {
  getPersonaByIdFromDb,
  getUserProfile,
  getWorkoutDetail,
} from '../../data/repositories';
import { DIALOGUE_CONTEXTS, getPersonaDialogue } from '../../domain/dialogue';
import { COLORS } from '../../theme/colors';
import { DIFFICULTY_LABELS, formatPrescription } from '../../utils/format';

export default function WorkoutDetailScreen() {
  const { id } = useLocalSearchParams();
  const db = useSQLiteContext();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [workout, setWorkout] = useState(null);
  const [persona, setPersona] = useState(null);
  const [expandedExerciseId, setExpandedExerciseId] = useState(null);

  useEffect(() => {
    let active = true;

    async function load() {
      const workoutId = Array.isArray(id) ? id[0] : id;
      const [profile, detail] = await Promise.all([
        getUserProfile(db),
        getWorkoutDetail(db, workoutId),
      ]);

      if (!active) {
        return;
      }

      if (detail) {
        const loadedPersona = await getPersonaByIdFromDb(
          db,
          detail.personaId,
          profile?.id ?? null
        );
        if (!active) {
          return;
        }
        setWorkout(detail);
        setPersona(loadedPersona);
        if (detail.exercises?.[0]) {
          setExpandedExerciseId(detail.exercises[0].id);
        }
      }

      setLoading(false);
    }

    load();
    return () => {
      active = false;
    };
  }, [db, id]);

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer} edges={['bottom']}>
        <ActivityIndicator size="large" color={COLORS.fitCoin} />
      </SafeAreaView>
    );
  }

  if (!workout || !persona) {
    return (
      <SafeAreaView style={styles.loadingContainer} edges={['bottom']}>
        <Text style={styles.errorText}>Treino não encontrado.</Text>
        <Pressable onPress={() => router.back()} style={styles.backFallbackBtn}>
          <Text style={styles.backFallbackText}>Voltar</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const preWorkoutQuote = getPersonaDialogue(
    persona,
    DIALOGUE_CONTEXTS.PRE_WORKOUT
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.heroCard, { borderColor: persona.accentColor }]}>
          <View style={styles.heroHeader}>
            <PersonaAvatar
              source={persona.avatar}
              size={60}
              accentColor={persona.accentColor}
              borderWidth={2}
            />
            <View style={styles.heroTitleGroup}>
              <Text style={[styles.personaTag, { color: persona.accentColor }]}>
                {persona.name} • {persona.style}
              </Text>
              <Text style={styles.workoutTitle}>{workout.title}</Text>
            </View>
          </View>

          <Text style={styles.workoutDesc}>{workout.description}</Text>

          <View style={styles.quoteBubble}>
            <Text style={styles.quoteText}>“{preWorkoutQuote}”</Text>
          </View>

          <View style={styles.chipRow}>
            <View style={styles.chip}>
              <MaterialCommunityIcons
                name="clock-outline"
                size={14}
                color={COLORS.textSecondary}
              />
              <Text style={styles.chipText}>{workout.estimatedMinutes} min</Text>
            </View>

            <View style={styles.chip}>
              <MaterialCommunityIcons
                name="signal-cellular-2"
                size={14}
                color={COLORS.textSecondary}
              />
              <Text style={styles.chipText}>
                {DIFFICULTY_LABELS[workout.difficulty] || workout.difficulty}
              </Text>
            </View>

            <View style={styles.chip}>
              <MaterialCommunityIcons
                name="circle-multiple"
                size={14}
                color={COLORS.fitCoin}
              />
              <Text style={[styles.chipText, { color: COLORS.fitCoin }]}>
                +{workout.rewardFitCoins} FC
              </Text>
            </View>

            <View style={styles.chip}>
              <MaterialCommunityIcons
                name="lightning-bolt"
                size={14}
                color={COLORS.xp}
              />
              <Text style={[styles.chipText, { color: COLORS.xp }]}>
                +{workout.rewardXp} XP
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Exercícios da Ficha</Text>
          <Text style={styles.sectionHint}>Toque para ver instruções</Text>
        </View>

        {workout.exercises.map((item, index) => {
          const isExpanded = expandedExerciseId === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() =>
                setExpandedExerciseId(isExpanded ? null : item.id)
              }
              style={[
                styles.exerciseCard,
                isExpanded && { borderColor: persona.accentColor },
              ]}
            >
              <View style={styles.exerciseTop}>
                <ExerciseMediaCard
                  exercise={item.exercise}
                  accentColor={persona.accentColor}
                  compact
                />

                <View style={styles.exerciseMain}>
                  <Text style={styles.exerciseName}>
                    {index + 1}. {item.exercise.name}
                  </Text>
                  <Text style={styles.exerciseMeta}>
                    {item.exercise.muscleGroup} • {item.exercise.equipment} •
                    Descanso {item.restSeconds}s
                  </Text>
                  {item.exercise.media?.hasStepVisuals ? (
                    <View style={styles.visualGuideTag}>
                      <MaterialCommunityIcons
                        name="image-multiple-outline"
                        size={12}
                        color={COLORS.xp}
                      />
                      <Text style={styles.visualGuideTagText}>
                        Guia animado + vídeo
                      </Text>
                    </View>
                  ) : null}
                </View>

                <View style={styles.rightCol}>
                  <Text
                    style={[
                      styles.prescriptionText,
                      { color: persona.accentColor },
                    ]}
                  >
                    {formatPrescription(item)}
                  </Text>
                  <MaterialCommunityIcons
                    name={isExpanded ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color={COLORS.textMuted}
                  />
                </View>
              </View>

              <Text style={styles.personaTip}>“{item.personaTip}”</Text>

              {isExpanded && (
                <View style={styles.instructionsBox}>
                  <ExerciseStepGuide
                    exercise={item.exercise}
                    accentColor={persona.accentColor}
                  />
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          onPress={() => router.push(`/workout/player/${workout.id}`)}
          style={[
            styles.startButton,
            { backgroundColor: persona.accentColor },
          ]}
        >
          <MaterialCommunityIcons
            name="play-circle-outline"
            size={22}
            color={COLORS.background}
          />
          <Text style={styles.startButtonText}>Iniciar Treino</Text>
        </Pressable>
      </View>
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
  errorText: {
    color: COLORS.textSecondary,
    fontSize: 15,
  },
  backFallbackBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 12,
  },
  backFallbackText: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  container: {
    padding: 20,
    paddingBottom: 24,
    gap: 14,
  },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    gap: 12,
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroTitleGroup: {
    flex: 1,
    gap: 2,
  },
  personaTag: {
    fontSize: 12,
    fontWeight: '700',
  },
  workoutTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  workoutDesc: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  quoteBubble: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 12,
    padding: 12,
  },
  quoteText: {
    fontSize: 13,
    fontStyle: 'italic',
    color: COLORS.textPrimary,
    lineHeight: 19,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.background,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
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
  sectionHint: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  exerciseCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  exerciseTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  orderBox: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  exerciseMain: {
    flex: 1,
    gap: 2,
  },
  exerciseName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  exerciseMeta: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  visualGuideTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  visualGuideTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.xp,
  },
  rightCol: {
    alignItems: 'flex-end',
    gap: 2,
  },
  prescriptionText: {
    fontSize: 12,
    fontWeight: '800',
  },
  personaTip: {
    fontSize: 12,
    fontStyle: 'italic',
    color: COLORS.textSecondary,
    lineHeight: 17,
  },
  instructionsBox: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
    gap: 6,
  },
  instructionsHeading: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  instructionLine: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 16,
  },
  startButtonText: {
    color: COLORS.background,
    fontSize: 16,
    fontWeight: '800',
  },
});
