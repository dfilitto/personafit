import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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

import { PersonaAvatar } from '../../components/PersonaAvatar';
import { XpProgressBar } from '../../components/XpProgressBar';
import {
  getPersonaByIdFromDb,
  getUserProfile,
  resetOnboarding,
  updateUserProfile,
} from '../../data/repositories';
import {
  calculateBmi,
  EXPERIENCE_LEVELS,
  FITNESS_GOALS,
  getExperienceLevelById,
  getFitnessGoalById,
  WEEKLY_GOAL_OPTIONS,
} from '../../domain/profile';
import { COLORS } from '../../theme/colors';

export default function ProfileTabScreen() {
  const db = useSQLiteContext();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [activePersona, setActivePersona] = useState(null);

  const [displayName, setDisplayName] = useState('');
  const [fitnessGoal, setFitnessGoal] = useState('saude');
  const [experienceLevel, setExperienceLevel] = useState('iniciante');
  const [weeklyGoalDays, setWeeklyGoalDays] = useState(3);
  const [age, setAge] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');

  const loadData = useCallback(async () => {
    const profile = await getUserProfile(db);
    if (!profile) {
      setLoading(false);
      return;
    }

    const persona = await getPersonaByIdFromDb(
      db,
      profile.activePersonaId,
      profile.id
    );

    setUserProfile(profile);
    setActivePersona(persona);
    setDisplayName(profile.displayName);
    setFitnessGoal(profile.fitnessGoal);
    setExperienceLevel(profile.experienceLevel);
    setWeeklyGoalDays(profile.weeklyGoalDays);
    setAge(profile.age ? String(profile.age) : '');
    setHeightCm(profile.heightCm ? String(profile.heightCm) : '');
    setWeightKg(profile.weightKg ? String(profile.weightKg) : '');
    setLoading(false);
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  async function handleSave() {
    if (!userProfile || saving) {
      return;
    }

    const trimmedName = displayName.trim();
    if (!trimmedName) {
      Alert.alert('Nome obrigatório', 'Informe como devemos chamar você.');
      return;
    }

    setSaving(true);
    try {
      const updated = await updateUserProfile(db, userProfile.id, {
        displayName: trimmedName,
        fitnessGoal,
        experienceLevel,
        weeklyGoalDays,
        age,
        heightCm,
        weightKg: weightKg.replace(',', '.'),
      });
      setUserProfile(updated);
      setAge(updated.age ? String(updated.age) : '');
      setHeightCm(updated.heightCm ? String(updated.heightCm) : '');
      setWeightKg(updated.weightKg ? String(updated.weightKg) : '');
      Alert.alert('Perfil salvo!', 'Seus dados foram atualizados localmente.');
    } finally {
      setSaving(false);
    }
  }

  async function handleReviewOnboarding() {
    if (!userProfile) {
      return;
    }
    await resetOnboarding(db, userProfile.id);
    router.replace('/onboarding');
  }

  if (loading || !userProfile) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.fitCoin} />
      </SafeAreaView>
    );
  }

  const liveBmi = calculateBmi(weightKg.replace(',', '.'), heightCm);
  const currentGoalMeta = getFitnessGoalById(fitnessGoal);
  const currentLevelMeta = getExperienceLevelById(experienceLevel);
  const accentColor = activePersona?.accentColor || COLORS.fitCoin;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View>
            <Text style={styles.title}>Perfil do Atleta</Text>
            <Text style={styles.subtitle}>
              Personalize seus dados, meta semanal e medidas corporais
            </Text>
          </View>

          <View style={[styles.summaryCard, { borderColor: accentColor }]}>
            <View style={styles.summaryTop}>
              {activePersona ? (
                <PersonaAvatar
                  source={activePersona.avatar}
                  size={64}
                  accentColor={accentColor}
                  borderWidth={2}
                />
              ) : null}
              <View style={styles.summaryInfo}>
                <Text style={styles.athleteName}>
                  {displayName.trim() || userProfile.displayName}
                </Text>
                <Text style={[styles.athleteGoal, { color: accentColor }]}>
                  {currentGoalMeta.label} • {currentLevelMeta.label}
                </Text>
                <Text style={styles.athleteMeta}>
                  Meta: {weeklyGoalDays}x por semana • {userProfile.fitCoinsBalance} FitCoins
                </Text>
              </View>
            </View>

            <XpProgressBar
              levelInfo={userProfile.levelInfo}
              accentColor={accentColor}
              compact
            />
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeading}>Identidade & Rotina</Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Nome ou apelido</Text>
              <TextInput
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="Como devemos te chamar?"
                placeholderTextColor={COLORS.textMuted}
                style={styles.textInput}
                autoCapitalize="words"
                maxLength={28}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Objetivo principal</Text>
              <View style={styles.chipsWrap}>
                {FITNESS_GOALS.map((goal) => {
                  const selected = fitnessGoal === goal.id;
                  return (
                    <Pressable
                      key={goal.id}
                      onPress={() => setFitnessGoal(goal.id)}
                      style={[
                        styles.choiceChip,
                        selected && {
                          borderColor: COLORS.fitCoin,
                          backgroundColor: 'rgba(255, 184, 0, 0.14)',
                        },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={goal.icon}
                        size={15}
                        color={selected ? COLORS.fitCoin : COLORS.textSecondary}
                      />
                      <Text
                        style={[
                          styles.choiceChipText,
                          selected && { color: COLORS.fitCoin },
                        ]}
                      >
                        {goal.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Nível de experiência</Text>
              <View style={styles.levelList}>
                {EXPERIENCE_LEVELS.map((level) => {
                  const selected = experienceLevel === level.id;
                  return (
                    <Pressable
                      key={level.id}
                      onPress={() => setExperienceLevel(level.id)}
                      style={[
                        styles.levelOption,
                        selected && {
                          borderColor: COLORS.xp,
                          backgroundColor: COLORS.surfaceElevated,
                        },
                      ]}
                    >
                      <View style={styles.levelHeader}>
                        <Text
                          style={[
                            styles.levelTitle,
                            selected && { color: COLORS.xp },
                          ]}
                        >
                          {level.label}
                        </Text>
                        {selected && (
                          <MaterialCommunityIcons
                            name="check-circle"
                            size={16}
                            color={COLORS.xp}
                          />
                        )}
                      </View>
                      <Text style={styles.levelDesc}>{level.description}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>
                Meta semanal de treinos ({weeklyGoalDays} dias/semana)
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
            </View>
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeadingRow}>
              <Text style={styles.sectionHeading}>Medidas Corporais</Text>
              <Text style={styles.optionalTag}>Opcional</Text>
            </View>
            <Text style={styles.sectionHelper}>
              Preencha altura e peso para visualizar seu IMC estimado e
              acompanhar sua evolução.
            </Text>

            <View style={styles.metricsRow}>
              <View style={styles.metricField}>
                <Text style={styles.fieldLabel}>Idade</Text>
                <TextInput
                  value={age}
                  onChangeText={setAge}
                  placeholder="Ex.: 30"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="number-pad"
                  maxLength={3}
                  style={styles.textInput}
                />
              </View>

              <View style={styles.metricField}>
                <Text style={styles.fieldLabel}>Altura (cm)</Text>
                <TextInput
                  value={heightCm}
                  onChangeText={setHeightCm}
                  placeholder="Ex.: 175"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="number-pad"
                  maxLength={3}
                  style={styles.textInput}
                />
              </View>

              <View style={styles.metricField}>
                <Text style={styles.fieldLabel}>Peso (kg)</Text>
                <TextInput
                  value={weightKg}
                  onChangeText={setWeightKg}
                  placeholder="Ex.: 78,5"
                  placeholderTextColor={COLORS.textMuted}
                  keyboardType="decimal-pad"
                  maxLength={5}
                  style={styles.textInput}
                />
              </View>
            </View>

            {liveBmi ? (
              <View style={styles.bmiCard}>
                <View>
                  <Text style={styles.bmiLabel}>IMC ESTIMADO</Text>
                  <Text style={styles.bmiCategory}>{liveBmi.category}</Text>
                </View>
                <Text
                  style={[
                    styles.bmiValue,
                    {
                      color:
                        liveBmi.tone === 'success'
                          ? COLORS.success
                          : liveBmi.tone === 'info'
                            ? COLORS.xp
                            : COLORS.fitCoin,
                    },
                  ]}
                >
                  {liveBmi.formatted}
                </Text>
              </View>
            ) : null}
          </View>

          <Pressable
            onPress={handleSave}
            disabled={saving}
            style={styles.saveButton}
          >
            <MaterialCommunityIcons
              name="content-save-outline"
              size={18}
              color={COLORS.background}
            />
            <Text style={styles.saveButtonText}>
              {saving ? 'Salvando...' : 'Salvar Alterações do Perfil'}
            </Text>
          </Pressable>

          <Pressable
            onPress={handleReviewOnboarding}
            style={styles.reviewIntroBtn}
          >
            <MaterialCommunityIcons
              name="presentation-play"
              size={16}
              color={COLORS.textSecondary}
            />
            <Text style={styles.reviewIntroText}>
              Rever apresentação inicial do PersonaFit
            </Text>
          </Pressable>
        </ScrollView>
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
  container: {
    padding: 20,
    paddingBottom: 36,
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
  summaryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    gap: 12,
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  summaryInfo: {
    flex: 1,
    gap: 2,
  },
  athleteName: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  athleteGoal: {
    fontSize: 12,
    fontWeight: '700',
  },
  athleteMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 14,
  },
  sectionHeadingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  optionalTag: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
    backgroundColor: COLORS.background,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  sectionHelper: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 17,
    marginTop: -6,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  textInput: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  choiceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  choiceChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  levelList: {
    gap: 8,
  },
  levelOption: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    gap: 3,
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  levelTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  levelDesc: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  daysRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dayPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    alignItems: 'center',
  },
  dayPillText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  metricField: {
    flex: 1,
    gap: 6,
  },
  bmiCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  bmiLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.textMuted,
  },
  bmiCategory: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  bmiValue: {
    fontSize: 26,
    fontWeight: '800',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.fitCoin,
    paddingVertical: 15,
    borderRadius: 16,
  },
  saveButtonText: {
    color: COLORS.background,
    fontSize: 15,
    fontWeight: '800',
  },
  reviewIntroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  reviewIntroText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
});
