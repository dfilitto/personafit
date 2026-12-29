import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PersonaAvatar } from '../components/PersonaAvatar';
import {
  completeOnboarding,
  getPersonasWithStatus,
  getUserProfile,
} from '../data/repositories';
import { FITNESS_GOALS, WEEKLY_GOAL_OPTIONS } from '../domain/profile';
import { COLORS } from '../theme/colors';

const INTRO_HIGHLIGHTS = [
  {
    icon: 'account-star',
    color: '#22C55E',
    title: 'Treine com Personalidade',
    description:
      'Escolha um alter ego que combina com o seu ritmo — do recomeço leve à musculação pesada.',
  },
  {
    icon: 'timer-play',
    color: '#38BDF8',
    title: 'Player Guiado Série a Série',
    description:
      'Instruções claras, cronômetro automático de descanso e falas exclusivas durante o treino.',
  },
  {
    icon: 'circle-multiple',
    color: '#FFB800',
    title: 'Ganhe FitCoins, XP & Conquistas',
    description:
      'Cada treino concluído gera FitCoins para destravar novas personas e medalhas na sua evolução.',
  },
];

export default function OnboardingScreen() {
  const db = useSQLiteContext();
  const router = useRouter();

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [displayName, setDisplayName] = useState('');
  const [fitnessGoal, setFitnessGoal] = useState('saude');
  const [weeklyGoalDays, setWeeklyGoalDays] = useState(3);
  const [personas, setPersonas] = useState([]);
  const [selectedPersonaId, setSelectedPersonaId] = useState('ze_piquenique');

  useEffect(() => {
    let active = true;

    async function load() {
      const profile = await getUserProfile(db);
      if (!active || !profile) {
        return;
      }
      const loadedPersonas = await getPersonasWithStatus(db, profile.id);
      if (!active) {
        return;
      }

      setUserProfile(profile);
      setDisplayName(
        profile.displayName === 'Atleta' ? '' : profile.displayName
      );
      setFitnessGoal(profile.fitnessGoal || 'saude');
      setWeeklyGoalDays(profile.weeklyGoalDays || 3);
      setPersonas(loadedPersonas);
      setSelectedPersonaId(profile.activePersonaId || 'ze_piquenique');
      setLoading(false);
    }

    load();
    return () => {
      active = false;
    };
  }, [db]);

  async function handleFinish() {
    if (!userProfile || saving) {
      return;
    }

    setSaving(true);
    try {
      const selected = personas.find((p) => p.id === selectedPersonaId);
      const activeId = selected?.isUnlocked
        ? selected.id
        : 'ze_piquenique';

      await completeOnboarding(db, {
        userId: userProfile.id,
        displayName: displayName.trim() || 'Atleta',
        activePersonaId: activeId,
        fitnessGoal,
        weeklyGoalDays,
      });

      router.replace('/(tabs)');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.fitCoin} />
      </SafeAreaView>
    );
  }

  const selectedPersona =
    personas.find((p) => p.id === selectedPersonaId) || personas[0];
  const mvpPersonas = personas.filter((p) => !p.comingSoon);

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.topBar}>
          <View style={styles.stepIndicatorRow}>
            {[0, 1, 2].map((index) => (
              <View
                key={index}
                style={[
                  styles.stepDot,
                  step === index && styles.stepDotActive,
                  step > index && styles.stepDotDone,
                ]}
              />
            ))}
          </View>
          <Text style={styles.stepLabel}>Passo {step + 1} de 3</Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {step === 0 && (
            <View style={styles.stepBody}>
              <View style={styles.heroBadge}>
                <MaterialCommunityIcons
                  name="lightning-bolt"
                  size={16}
                  color={COLORS.fitCoin}
                />
                <Text style={styles.heroBadgeText}>Bem-vindo ao PersonaFit</Text>
              </View>

              <Text style={styles.title}>
                Seu treino,{'\n'}com a sua cara.
              </Text>
              <Text style={styles.subtitle}>
                Transforme sua rotina de exercícios em uma jornada leve,
                divertida e gamificada — 100% funcional offline.
              </Text>

              <View style={styles.highlightsList}>
                {INTRO_HIGHLIGHTS.map((item) => (
                  <View key={item.title} style={styles.highlightCard}>
                    <View
                      style={[
                        styles.highlightIcon,
                        { borderColor: item.color },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={item.icon}
                        size={22}
                        color={item.color}
                      />
                    </View>
                    <View style={styles.highlightTextGroup}>
                      <Text style={styles.highlightTitle}>{item.title}</Text>
                      <Text style={styles.highlightDesc}>
                        {item.description}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {step === 1 && (
            <View style={styles.stepBody}>
              <View style={styles.heroBadge}>
                <MaterialCommunityIcons
                  name="account-edit"
                  size={16}
                  color={COLORS.xp}
                />
                <Text style={[styles.heroBadgeText, { color: COLORS.xp }]}>
                  Seu Perfil Local
                </Text>
              </View>

              <Text style={styles.title}>Como podemos chamar você?</Text>
              <Text style={styles.subtitle}>
                As personas vão usar seu nome para te receber, motivar nos
                treinos e celebrar suas conquistas.
              </Text>

              <View style={styles.inputCard}>
                <Text style={styles.inputLabel}>Seu nome ou apelido</Text>
                <TextInput
                  value={displayName}
                  onChangeText={setDisplayName}
                  placeholder="Ex.: Danilo, Guerreiro, Atleta..."
                  placeholderTextColor={COLORS.textMuted}
                  style={styles.input}
                  autoCapitalize="words"
                  maxLength={28}
                  returnKeyType="next"
                  onSubmitEditing={() => setStep(2)}
                />

                <Text style={styles.inputLabel}>Qual seu foco principal?</Text>
                <View style={styles.chipsWrap}>
                  {FITNESS_GOALS.map((goal) => {
                    const selected = fitnessGoal === goal.id;
                    return (
                      <Pressable
                        key={goal.id}
                        onPress={() => setFitnessGoal(goal.id)}
                        style={[
                          styles.goalChip,
                          selected && {
                            borderColor: COLORS.fitCoin,
                            backgroundColor: 'rgba(255, 184, 0, 0.14)',
                          },
                        ]}
                      >
                        <MaterialCommunityIcons
                          name={goal.icon}
                          size={14}
                          color={selected ? COLORS.fitCoin : COLORS.textSecondary}
                        />
                        <Text
                          style={[
                            styles.goalChipText,
                            selected && { color: COLORS.fitCoin },
                          ]}
                        >
                          {goal.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={styles.inputLabel}>
                  Meta semanal ({weeklyGoalDays} dias por semana)
                </Text>
                <View style={styles.daysRow}>
                  {WEEKLY_GOAL_OPTIONS.map((days) => {
                    const selected = weeklyGoalDays === days;
                    return (
                      <Pressable
                        key={days}
                        onPress={() => setWeeklyGoalDays(days)}
                        style={[
                          styles.dayPill,
                          selected && {
                            backgroundColor: COLORS.fitCoin,
                            borderColor: COLORS.fitCoin,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.dayPillText,
                            selected && { color: COLORS.background },
                          ]}
                        >
                          {days}x
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={styles.inputHelper}>
                  Você poderá completar idade, altura, peso e editar tudo depois
                  na aba Perfil.
                </Text>
              </View>
            </View>
          )}

          {step === 2 && (
            <View style={styles.stepBody}>
              <View style={styles.heroBadge}>
                <MaterialCommunityIcons
                  name="account-group"
                  size={16}
                  color={COLORS.success}
                />
                <Text style={[styles.heroBadgeText, { color: COLORS.success }]}>
                  Escolha seu Alter Ego
                </Text>
              </View>

              <Text style={styles.title}>Conheça o Elenco</Text>
              <Text style={styles.subtitle}>
                Você começa grátis com o{' '}
                <Text style={styles.boldText}>Zé Piquenique</Text> e acumula{' '}
                <Text style={styles.coinHighlight}>FitCoins</Text> nos treinos
                para destravar os demais!
              </Text>

              <View style={styles.personaList}>
                {mvpPersonas.map((persona) => {
                  const isSelected = persona.id === selectedPersona?.id;
                  return (
                    <Pressable
                      key={persona.id}
                      onPress={() => setSelectedPersonaId(persona.id)}
                      style={[
                        styles.personaOption,
                        isSelected && {
                          borderColor: persona.accentColor,
                          backgroundColor: COLORS.surfaceElevated,
                        },
                      ]}
                    >
                      <PersonaAvatar
                        source={persona.avatar}
                        size={56}
                        accentColor={
                          isSelected ? persona.accentColor : COLORS.border
                        }
                        borderWidth={isSelected ? 2.5 : 1.5}
                        dimmed={!persona.isUnlocked}
                      />
                      <View style={styles.personaInfo}>
                        <View style={styles.personaNameRow}>
                          <Text style={styles.personaName}>{persona.name}</Text>
                          <View
                            style={[
                              styles.statusBadge,
                              persona.isUnlocked
                                ? styles.statusUnlocked
                                : styles.statusLocked,
                            ]}
                          >
                            {persona.isUnlocked ? (
                              <Text style={styles.statusUnlockedText}>
                                Liberada
                              </Text>
                            ) : (
                              <>
                                <MaterialCommunityIcons
                                  name="lock"
                                  size={11}
                                  color={COLORS.fitCoin}
                                />
                                <Text style={styles.statusLockedText}>
                                  {persona.unlockCost} FC
                                </Text>
                              </>
                            )}
                          </View>
                        </View>
                        <Text
                          style={[
                            styles.personaStyle,
                            { color: persona.accentColor },
                          ]}
                        >
                          {persona.subtitle} • {persona.style}
                        </Text>
                        <Text style={styles.personaPsychology} numberOfLines={2}>
                          {persona.psychology}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>

              {selectedPersona && !selectedPersona.isUnlocked && (
                <View style={styles.lockedHintBox}>
                  <MaterialCommunityIcons
                    name="information-outline"
                    size={16}
                    color={COLORS.fitCoin}
                  />
                  <Text style={styles.lockedHintText}>
                    {selectedPersona.name} custa {selectedPersona.unlockCost}{' '}
                    FitCoins. Você iniciará com o Zé Piquenique e poderá
                    destravá-lo na aba Personas assim que juntar os FitCoins!
                  </Text>
                </View>
              )}
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          {step > 0 && (
            <Pressable
              onPress={() => setStep((prev) => prev - 1)}
              style={styles.secondaryButton}
            >
              <Text style={styles.secondaryButtonText}>Voltar</Text>
            </Pressable>
          )}

          {step < 2 ? (
            <Pressable
              onPress={() => setStep((prev) => prev + 1)}
              style={[styles.primaryButton, styles.flex]}
            >
              <Text style={styles.primaryButtonText}>
                {step === 0 ? 'Começar' : 'Continuar'}
              </Text>
              <MaterialCommunityIcons
                name="arrow-right"
                size={18}
                color={COLORS.background}
              />
            </Pressable>
          ) : (
            <Pressable
              onPress={handleFinish}
              disabled={saving}
              style={[
                styles.primaryButton,
                styles.flex,
                { backgroundColor: COLORS.success },
              ]}
            >
              <Text style={styles.primaryButtonText}>
                {saving ? 'Entrando...' : 'Ir para os Treinos'}
              </Text>
              <MaterialCommunityIcons
                name="rocket-launch-outline"
                size={18}
                color={COLORS.background}
              />
            </Pressable>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  stepIndicatorRow: {
    flexDirection: 'row',
    gap: 8,
  },
  stepDot: {
    width: 28,
    height: 6,
    borderRadius: 999,
    backgroundColor: COLORS.border,
  },
  stepDotActive: {
    width: 44,
    backgroundColor: COLORS.fitCoin,
  },
  stepDotDone: {
    backgroundColor: COLORS.success,
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 24,
  },
  stepBody: {
    gap: 16,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  heroBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.fitCoin,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.textPrimary,
    lineHeight: 36,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 21,
  },
  boldText: {
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  coinHighlight: {
    fontWeight: '700',
    color: COLORS.fitCoin,
  },
  highlightsList: {
    gap: 12,
    marginTop: 8,
  },
  highlightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  highlightIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightTextGroup: {
    flex: 1,
    gap: 3,
  },
  highlightTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  highlightDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  inputCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
    marginTop: 6,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  inputHelper: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 17,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  goalChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  goalChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  daysRow: {
    flexDirection: 'row',
    gap: 6,
  },
  dayPill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    alignItems: 'center',
  },
  dayPillText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  personaList: {
    gap: 10,
  },
  personaOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  personaInfo: {
    flex: 1,
    gap: 3,
  },
  personaNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  personaName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  personaStyle: {
    fontSize: 12,
    fontWeight: '600',
  },
  personaPsychology: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  statusUnlocked: {
    backgroundColor: 'rgba(34, 197, 94, 0.16)',
  },
  statusUnlockedText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.success,
  },
  statusLocked: {
    backgroundColor: 'rgba(255, 184, 0, 0.14)',
  },
  statusLockedText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.fitCoin,
  },
  lockedHintBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  lockedHintText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  secondaryButton: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: COLORS.textPrimary,
    fontWeight: '700',
    fontSize: 14,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 14,
    backgroundColor: COLORS.fitCoin,
  },
  primaryButtonText: {
    color: COLORS.background,
    fontWeight: '800',
    fontSize: 15,
  },
});
