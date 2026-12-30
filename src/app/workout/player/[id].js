import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useKeepAwake } from 'expo-keep-awake';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ExerciseMediaCard } from '../../../components/ExerciseMediaCard';
import { ExerciseStepGuide } from '../../../components/ExerciseStepGuide';
import { PersonaAvatar } from '../../../components/PersonaAvatar';
import {
  completeWorkoutSession,
  getPersonaByIdFromDb,
  getUserProfile,
  getWorkoutDetail,
} from '../../../data/repositories';
import { DIALOGUE_CONTEXTS, getPersonaDialogue } from '../../../domain/dialogue';
import { COLORS } from '../../../theme/colors';
import { formatSingleSetTarget, formatTimer } from '../../../utils/format';
import {
  triggerRestFinishedHaptic,
  triggerSelectionHaptic,
  triggerSetCompleteHaptic,
  triggerWorkoutCompleteHaptic,
} from '../../../utils/haptics';

export default function WorkoutPlayerScreen() {
  useKeepAwake();
  const { id } = useLocalSearchParams();
  const db = useSQLiteContext();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [finishing, setFinishing] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [workout, setWorkout] = useState(null);
  const [persona, setPersona] = useState(null);

  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [setIndex, setSetIndex] = useState(1);
  const [phase, setPhase] = useState('exercise'); // 'exercise' | 'rest'
  const [stageView, setStageView] = useState('media'); // 'media' | 'steps'

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [exerciseTimer, setExerciseTimer] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [restTimer, setRestTimer] = useState(0);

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

      if (profile && detail) {
        const loadedPersona = await getPersonaByIdFromDb(
          db,
          detail.personaId,
          profile.id
        );
        if (!active) {
          return;
        }
        setUserProfile(profile);
        setWorkout(detail);
        setPersona(loadedPersona);

        const firstExercise = detail.exercises[0];
        if (firstExercise?.durationSeconds) {
          setExerciseTimer(firstExercise.durationSeconds);
        }
      }

      setLoading(false);
    }

    load();
    return () => {
      active = false;
    };
  }, [db, id]);

  // Overall session stopwatch
  useEffect(() => {
    if (loading || !workout || finishing) {
      return undefined;
    }
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [loading, workout, finishing]);

  const currentExercise = workout?.exercises?.[exerciseIndex] || null;
  const totalExercises = workout?.exercises?.length || 0;

  const isLastSetOfExercise = currentExercise
    ? setIndex >= currentExercise.sets
    : false;
  const isLastExercise = exerciseIndex >= totalExercises - 1;
  const isFinalSetOverall = isLastExercise && isLastSetOfExercise;

  const moveToNextStepAfterRest = useCallback(() => {
    if (!workout || !currentExercise) {
      return;
    }

    setPhase('exercise');
    setTimerRunning(false);
    setStageView('media');

    if (setIndex < currentExercise.sets) {
      setSetIndex((prev) => prev + 1);
      setExerciseTimer(currentExercise.durationSeconds || 0);
    } else if (exerciseIndex + 1 < workout.exercises.length) {
      const nextEx = workout.exercises[exerciseIndex + 1];
      setExerciseIndex((prev) => prev + 1);
      setSetIndex(1);
      setExerciseTimer(nextEx.durationSeconds || 0);
    }
  }, [workout, currentExercise, setIndex, exerciseIndex]);

  // Timed exercise countdown
  useEffect(() => {
    if (phase !== 'exercise' || !timerRunning) {
      return undefined;
    }

    const interval = setInterval(() => {
      setExerciseTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          queueMicrotask(() => {
            setTimerRunning(false);
            triggerRestFinishedHaptic();
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [phase, timerRunning]);

  // Automatic rest countdown
  useEffect(() => {
    if (phase !== 'rest') {
      return undefined;
    }

    const interval = setInterval(() => {
      setRestTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          queueMicrotask(() => {
            triggerRestFinishedHaptic();
            moveToNextStepAfterRest();
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [phase, moveToNextStepAfterRest]);

  async function handleCompleteWorkout() {
    if (!userProfile || !workout || finishing) {
      return;
    }

    setFinishing(true);
    try {
      const result = await completeWorkoutSession(db, {
        userId: userProfile.id,
        workoutId: workout.id,
        durationSeconds: Math.max(60, elapsedSeconds),
      });

      triggerWorkoutCompleteHaptic();

      router.replace({
        pathname: '/workout/summary',
        params: {
          payload: JSON.stringify(result),
        },
      });
    } catch {
      setFinishing(false);
      Alert.alert(
        'Erro ao salvar treino',
        'Não foi possível registrar a conclusão do treino. Tente novamente.'
      );
    }
  }

  function handleCompleteSet() {
    if (!currentExercise) {
      return;
    }

    setTimerRunning(false);

    if (isFinalSetOverall) {
      handleCompleteWorkout();
      return;
    }

    triggerSetCompleteHaptic();
    setRestTimer(currentExercise.restSeconds || 30);
    setPhase('rest');
  }

  function handleExitPress() {
    Alert.alert(
      'Sair do treino?',
      'Seu progresso nesta sessão ainda não foi salvo. Deseja encerrar agora?',
      [
        { text: 'Continuar treinando', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: () => router.back(),
        },
      ]
    );
  }

  if (loading || !workout || !persona || !currentExercise) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.fitCoin} />
        <Text style={styles.loadingText}>Preparando player de treino...</Text>
      </SafeAreaView>
    );
  }

  const totalSetsCount = workout.exercises.reduce((acc, ex) => acc + ex.sets, 0);
  const completedSetsBeforeCurrent =
    workout.exercises
      .slice(0, exerciseIndex)
      .reduce((acc, ex) => acc + ex.sets, 0) +
    (setIndex - 1);
  const overallProgressPercent = Math.round(
    (completedSetsBeforeCurrent / Math.max(1, totalSetsCount)) * 100
  );

  const restQuote = getPersonaDialogue(
    persona,
    DIALOGUE_CONTEXTS.REST,
    exerciseIndex + setIndex
  );

  const nextPreviewText =
    setIndex < currentExercise.sets
      ? `Série ${setIndex + 1} de ${currentExercise.sets} — ${currentExercise.exercise.name}`
      : workout.exercises[exerciseIndex + 1]
        ? `Próximo exercício: ${workout.exercises[exerciseIndex + 1].exercise.name}`
        : '';

  const isTimedExercise = Boolean(currentExercise.durationSeconds);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <Pressable onPress={handleExitPress} style={styles.closeButton}>
          <MaterialCommunityIcons
            name="close"
            size={22}
            color={COLORS.textPrimary}
          />
        </Pressable>

        <View style={styles.topCenter}>
          <Text style={styles.topWorkoutTitle} numberOfLines={1}>
            {workout.title}
          </Text>
          <Text style={styles.topSubText}>
            Exercício {exerciseIndex + 1} de {totalExercises} •{' '}
            {formatTimer(elapsedSeconds)}
          </Text>
        </View>

        <View style={styles.percentPill}>
          <Text style={styles.percentText}>{overallProgressPercent}%</Text>
        </View>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${overallProgressPercent}%`,
              backgroundColor: persona.accentColor,
            },
          ]}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {phase === 'exercise' ? (
          <View style={styles.stageContainer}>
            <View style={styles.stageSwitcher}>
              <Pressable
                onPress={() => setStageView('media')}
                style={[
                  styles.switchTab,
                  stageView === 'media' && {
                    backgroundColor: COLORS.surfaceElevated,
                    borderColor: persona.accentColor,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name={
                    currentExercise.exercise.media?.videoSource
                      ? 'play-box-outline'
                      : 'image-outline'
                  }
                  size={15}
                  color={
                    stageView === 'media'
                      ? persona.accentColor
                      : COLORS.textSecondary
                  }
                />
                <Text
                  style={[
                    styles.switchTabText,
                    stageView === 'media' && { color: persona.accentColor },
                  ]}
                >
                  {currentExercise.exercise.media?.videoSource
                    ? 'Vídeo'
                    : 'Demonstração'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setStageView('steps')}
                style={[
                  styles.switchTab,
                  stageView === 'steps' && {
                    backgroundColor: COLORS.surfaceElevated,
                    borderColor: persona.accentColor,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name="image-multiple-outline"
                  size={15}
                  color={
                    stageView === 'steps'
                      ? persona.accentColor
                      : COLORS.textSecondary
                  }
                />
                <Text
                  style={[
                    styles.switchTabText,
                    stageView === 'steps' && { color: persona.accentColor },
                  ]}
                >
                  Guia Técnico
                </Text>
              </Pressable>
            </View>

            {stageView === 'media' ? (
              <ExerciseMediaCard
                exercise={currentExercise.exercise}
                accentColor={persona.accentColor}
                timerActive={timerRunning}
              />
            ) : (
              <View style={styles.instructionsPanel}>
                <ExerciseStepGuide
                  key={currentExercise.exercise.id}
                  exercise={currentExercise.exercise}
                  accentColor={persona.accentColor}
                />
              </View>
            )}

            <View style={styles.exerciseHeaderBlock}>
              <Text style={[styles.setLabel, { color: persona.accentColor }]}>
                SÉRIE {setIndex} DE {currentExercise.sets}
              </Text>
              <Text style={styles.exerciseTitle}>
                {currentExercise.exercise.name}
              </Text>
            </View>

            {isTimedExercise ? (
              <View style={styles.timerCard}>
                <Text style={styles.timerReadout}>
                  {formatTimer(exerciseTimer)}
                </Text>
                <Text style={styles.timerCaption}>
                  Meta: {formatSingleSetTarget(currentExercise)}
                </Text>
                <View style={styles.timerControls}>
                  <Pressable
                    onPress={() => {
                      if (!timerRunning && exerciseTimer <= 0) {
                        setExerciseTimer(currentExercise.durationSeconds || 0);
                      }
                      setTimerRunning((prev) => !prev);
                    }}
                    style={[
                      styles.timerBtn,
                      { backgroundColor: persona.accentColor },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={timerRunning ? 'pause' : 'play'}
                      size={18}
                      color={COLORS.background}
                    />
                    <Text style={styles.timerBtnDarkText}>
                      {timerRunning ? 'Pausar' : 'Iniciar Timer'}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => {
                      setTimerRunning(false);
                      setExerciseTimer(currentExercise.durationSeconds || 0);
                    }}
                    style={styles.timerResetBtn}
                  >
                    <MaterialCommunityIcons
                      name="restart"
                      size={18}
                      color={COLORS.textPrimary}
                    />
                  </Pressable>
                </View>
              </View>
            ) : (
              <View style={styles.repsCard}>
                <Text style={styles.repsValue}>{currentExercise.reps}</Text>
                <Text style={styles.repsLabel}>repetições nesta série</Text>
              </View>
            )}

            <View style={styles.personaBubbleCard}>
              <PersonaAvatar
                source={persona.avatar}
                size={44}
                accentColor={persona.accentColor}
                borderWidth={2}
              />
              <View style={styles.personaBubbleTextGroup}>
                <Text
                  style={[
                    styles.personaBubbleName,
                    { color: persona.accentColor },
                  ]}
                >
                  Dica de {persona.name}
                </Text>
                <Text style={styles.personaBubbleQuote}>
                  “{currentExercise.personaTip}”
                </Text>
              </View>
            </View>

            {nextPreviewText.length > 0 && (
              <View style={styles.nextUpBox}>
                <Text style={styles.nextUpLabel}>A SEGUIR</Text>
                <Text style={styles.nextUpTitle}>{nextPreviewText}</Text>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.restContainer}>
            <View style={styles.restBadge}>
              <MaterialCommunityIcons
                name="weather-night"
                size={16}
                color={COLORS.xp}
              />
              <Text style={styles.restBadgeText}>DESCANSO ENTRE SÉRIES</Text>
            </View>

            <View style={styles.restClockCircle}>
              <Text style={styles.restTimerValue}>
                {formatTimer(restTimer)}
              </Text>
              <Text style={styles.restTimerLabel}>respire e recupere</Text>
            </View>

            <View style={styles.personaBubbleCard}>
              <PersonaAvatar
                source={persona.avatar}
                size={52}
                accentColor={persona.accentColor}
                borderWidth={2}
              />
              <View style={styles.personaBubbleTextGroup}>
                <Text
                  style={[
                    styles.personaBubbleName,
                    { color: persona.accentColor },
                  ]}
                >
                  {persona.name} diz:
                </Text>
                <Text style={styles.personaBubbleQuote}>“{restQuote}”</Text>
              </View>
            </View>

            {nextPreviewText.length > 0 && (
              <View style={styles.nextUpBox}>
                <Text style={styles.nextUpLabel}>A SEGUIR</Text>
                <Text style={styles.nextUpTitle}>{nextPreviewText}</Text>
              </View>
            )}

            <View style={styles.restActionRow}>
              <Pressable
                onPress={() => {
                  triggerSelectionHaptic();
                  setRestTimer((prev) => prev + 15);
                }}
                style={styles.addRestButton}
              >
                <Text style={styles.addRestText}>+15s descanso</Text>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        {phase === 'exercise' ? (
          <Pressable
            onPress={handleCompleteSet}
            disabled={finishing}
            style={[
              styles.primaryAction,
              {
                backgroundColor: isFinalSetOverall
                  ? COLORS.fitCoin
                  : persona.accentColor,
              },
            ]}
          >
            <MaterialCommunityIcons
              name={isFinalSetOverall ? 'trophy-outline' : 'check-bold'}
              size={20}
              color={COLORS.background}
            />
            <Text style={styles.primaryActionText}>
              {finishing
                ? 'Salvando treino...'
                : isFinalSetOverall
                  ? 'Finalizar Treino & Resgatar FitCoins'
                  : 'Concluir Série'}
            </Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={moveToNextStepAfterRest}
            style={[
              styles.primaryAction,
              { backgroundColor: persona.accentColor },
            ]}
          >
            <MaterialCommunityIcons
              name="skip-next"
              size={22}
              color={COLORS.background}
            />
            <Text style={styles.primaryActionText}>Pular Descanso</Text>
          </Pressable>
        )}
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
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  closeButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topCenter: {
    flex: 1,
  },
  topWorkoutTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  topSubText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  percentPill: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  percentText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  progressTrack: {
    height: 4,
    backgroundColor: COLORS.surface,
    width: '100%',
  },
  progressFill: {
    height: '100%',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 28,
  },
  stageContainer: {
    gap: 14,
  },
  stageSwitcher: {
    flexDirection: 'row',
    gap: 8,
  },
  switchTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  switchTabText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  mediaStage: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    borderWidth: 1.5,
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 12,
  },
  mediaIconRing: {
    width: 96,
    height: 96,
    borderRadius: 999,
    borderWidth: 2,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  muscleBadge: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  exerciseHeaderBlock: {
    alignItems: 'center',
    gap: 4,
  },
  setLabel: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  exerciseTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  repsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    gap: 2,
  },
  repsValue: {
    fontSize: 44,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  repsLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  timerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    gap: 10,
  },
  timerReadout: {
    fontSize: 46,
    fontWeight: '800',
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  timerCaption: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  timerControls: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  timerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
  },
  timerBtnDarkText: {
    color: COLORS.background,
    fontWeight: '800',
    fontSize: 13,
  },
  timerResetBtn: {
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  personaBubbleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 16,
    padding: 14,
  },
  personaBubbleTextGroup: {
    flex: 1,
    gap: 3,
  },
  personaBubbleName: {
    fontSize: 12,
    fontWeight: '800',
  },
  personaBubbleQuote: {
    fontSize: 13,
    fontStyle: 'italic',
    color: COLORS.textPrimary,
    lineHeight: 19,
  },
  instructionsToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  instructionsToggleText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  instructionsPanel: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  instructionStep: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  restContainer: {
    alignItems: 'center',
    gap: 18,
    paddingTop: 12,
  },
  restBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surfaceElevated,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  restBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.xp,
  },
  restClockCircle: {
    width: 190,
    height: 190,
    borderRadius: 999,
    borderWidth: 4,
    borderColor: COLORS.xp,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  restTimerValue: {
    fontSize: 48,
    fontWeight: '800',
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  restTimerLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  nextUpBox: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  nextUpLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.textMuted,
  },
  nextUpTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  restActionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  addRestButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  addRestText: {
    color: COLORS.textPrimary,
    fontWeight: '700',
    fontSize: 13,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  primaryAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 16,
  },
  primaryActionText: {
    color: COLORS.background,
    fontSize: 15,
    fontWeight: '800',
  },
});
