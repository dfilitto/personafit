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

import { AvatarPickerModal } from '../../components/AvatarPickerModal';
import { PersonaAvatar } from '../../components/PersonaAvatar';
import { XpProgressBar } from '../../components/XpProgressBar';
import {
  getPresetAvatarById,
  resolveUserAvatarSource,
} from '../../data/catalog/avatars';
import {
  getBodyMeasurements,
  getPersonaByIdFromDb,
  getUserProfile,
  resetOnboarding,
  updateUserAvatar,
  updateUserProfile,
} from '../../data/repositories';
import {
  formatDecimalBr,
  formatSignedDelta,
  summarizeMeasurements,
} from '../../domain/measurements';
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
  const [avatarModalVisible, setAvatarModalVisible] = useState(false);

  const [userProfile, setUserProfile] = useState(null);
  const [activePersona, setActivePersona] = useState(null);
  const [measurementSummary, setMeasurementSummary] = useState(null);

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

    const [persona, measurements] = await Promise.all([
      getPersonaByIdFromDb(db, profile.activePersonaId, profile.id),
      getBodyMeasurements(db, profile.id, 30),
    ]);

    setUserProfile(profile);
    setActivePersona(persona);
    setMeasurementSummary(summarizeMeasurements(measurements));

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

  async function handleSelectPresetAvatar(presetId) {
    if (!userProfile) {
      return;
    }
    const updated = await updateUserAvatar(db, userProfile.id, {
      avatarType: 'preset',
      avatarValue: presetId,
    });
    setUserProfile(updated);
    setAvatarModalVisible(false);
  }

  async function handleSelectCustomAvatar(imageValue) {
    if (!userProfile) {
      return;
    }
    const updated = await updateUserAvatar(db, userProfile.id, {
      avatarType: 'custom',
      avatarValue: imageValue,
    });
    setUserProfile(updated);
    setAvatarModalVisible(false);
  }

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
      const updatedMeasurements = await getBodyMeasurements(
        db,
        userProfile.id,
        30
      );
      setUserProfile(updated);
      setMeasurementSummary(summarizeMeasurements(updatedMeasurements));
      setAge(updated.age ? String(updated.age) : '');
      setHeightCm(updated.heightCm ? String(updated.heightCm) : '');
      setWeightKg(updated.weightKg ? String(updated.weightKg) : '');
      Alert.alert(
        'Perfil salvo!',
        'Seus dados foram atualizados e o peso foi sincronizado com seu histórico de medidas.'
      );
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

  const userAvatarSource = resolveUserAvatarSource({
    avatarType: userProfile.avatarType,
    avatarValue: userProfile.avatarValue,
  });
  const avatarAccentColor =
    userProfile.avatarType === 'preset'
      ? getPresetAvatarById(userProfile.avatarValue).accentColor
      : COLORS.fitCoin;

  const deltaStartText = formatSignedDelta(
    measurementSummary?.weightDeltaFromStart,
    'kg'
  );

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
              Sua foto, metas pessoais e acompanhamento corporal
            </Text>
          </View>

          <View style={[styles.summaryCard, { borderColor: avatarAccentColor }]}>
            <View style={styles.summaryTop}>
              <Pressable
                onPress={() => setAvatarModalVisible(true)}
                style={styles.avatarTouchable}
              >
                <PersonaAvatar
                  source={userAvatarSource}
                  size={74}
                  accentColor={avatarAccentColor}
                  borderWidth={2.5}
                />
                <View style={styles.cameraBadge}>
                  <MaterialCommunityIcons
                    name="camera"
                    size={14}
                    color={COLORS.background}
                  />
                </View>
              </Pressable>

              <View style={styles.summaryInfo}>
                <Text style={styles.athleteName}>
                  {displayName.trim() || userProfile.displayName}
                </Text>
                <Text style={[styles.athleteGoal, { color: avatarAccentColor }]}>
                  {currentGoalMeta.label} • {currentLevelMeta.label}
                </Text>

                {activePersona ? (
                  <View style={styles.coachPill}>
                    <MaterialCommunityIcons
                      name="account-star-outline"
                      size={13}
                      color={activePersona.accentColor}
                    />
                    <Text style={styles.coachPillText}>
                      Treinando com {activePersona.name}
                    </Text>
                  </View>
                ) : null}

                <Pressable
                  onPress={() => setAvatarModalVisible(true)}
                  style={styles.changePhotoLink}
                >
                  <Text style={styles.changePhotoText}>
                    Trocar foto ou avatar caricato
                  </Text>
                </Pressable>
              </View>
            </View>

            <XpProgressBar
              levelInfo={userProfile.levelInfo}
              accentColor={avatarAccentColor}
              compact
            />
          </View>

          <Pressable
            onPress={() => router.push('/measurements')}
            style={({ pressed }) => [
              styles.evolutionBanner,
              pressed && { backgroundColor: COLORS.surfaceElevated },
            ]}
          >
            <View style={styles.evolutionLeft}>
              <View style={styles.evolutionIconBox}>
                <MaterialCommunityIcons
                  name="chart-timeline-variant"
                  size={22}
                  color={COLORS.xp}
                />
              </View>
              <View style={styles.evolutionTextGroup}>
                <Text style={styles.evolutionTitle}>
                  Histórico & Evolução Corporal
                </Text>
                <Text style={styles.evolutionSub}>
                  {measurementSummary && measurementSummary.count > 0
                    ? `${measurementSummary.count} ${
                        measurementSummary.count === 1
                          ? 'medição salva'
                          : 'medições salvas'
                      } • Atual: ${formatDecimalBr(
                        measurementSummary.latest.weightKg
                      )} kg${
                        deltaStartText ? ` (${deltaStartText} desde o início)` : ''
                      }`
                    : 'Registre peso e medidas (cintura, braço, peitoral) para ver seu avanço'}
                </Text>
              </View>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={22}
              color={COLORS.textSecondary}
            />
          </Pressable>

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
              <Text style={styles.sectionHeading}>Medidas Atuais</Text>
              <Pressable onPress={() => router.push('/measurements')}>
                <Text style={styles.linkText}>Ver histórico completo</Text>
              </Pressable>
            </View>
            <Text style={styles.sectionHelper}>
              Ao alterar seu peso aqui e salvar, um novo marco é adicionado
              automaticamente ao seu histórico de evolução.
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

            {measurementSummary &&
            measurementSummary.circumferenceSummaries.length > 0 ? (
              <View style={styles.circumferenceSection}>
                <View style={styles.circumferenceHeader}>
                  <Text style={styles.circumferenceHeading}>
                    Últimas circunferências registradas
                  </Text>
                  <Pressable onPress={() => router.push('/measurements')}>
                    <Text style={styles.linkText}>Atualizar</Text>
                  </Pressable>
                </View>
                <View style={styles.circumferenceGrid}>
                  {measurementSummary.circumferenceSummaries.map((metric) => {
                    const delta = formatSignedDelta(
                      metric.deltaFromStart,
                      metric.unit
                    );
                    return (
                      <Pressable
                        key={metric.key}
                        onPress={() => router.push('/measurements')}
                        style={styles.circumferenceTile}
                      >
                        <Text style={styles.circumferenceLabel}>
                          {metric.label}
                        </Text>
                        <Text style={styles.circumferenceValue}>
                          {formatDecimalBr(metric.latestValue)} cm
                        </Text>
                        {delta ? (
                          <Text
                            style={[
                              styles.circumferenceDelta,
                              { color: metric.color },
                            ]}
                          >
                            {delta}
                          </Text>
                        ) : null}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : (
              <Pressable
                onPress={() => router.push('/measurements')}
                style={styles.addCircumferencePrompt}
              >
                <MaterialCommunityIcons
                  name="tape-measure"
                  size={16}
                  color={COLORS.xp}
                />
                <Text style={styles.addCircumferenceText}>
                  Registrar cintura, peitoral, braço e quadril
                </Text>
                <MaterialCommunityIcons
                  name="chevron-right"
                  size={16}
                  color={COLORS.textMuted}
                />
              </Pressable>
            )}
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

          <Pressable
            onPress={() => router.push('/about')}
            style={styles.reviewIntroBtn}
          >
            <MaterialCommunityIcons
              name="shield-check-outline"
              size={16}
              color={COLORS.textSecondary}
            />
            <Text style={styles.reviewIntroText}>
              Sobre o PersonaFit & Privacidade
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <AvatarPickerModal
        visible={avatarModalVisible}
        avatarType={userProfile.avatarType}
        avatarValue={userProfile.avatarValue}
        onSelectPreset={handleSelectPresetAvatar}
        onSelectCustomImage={handleSelectCustomAvatar}
        onClose={() => setAvatarModalVisible(false)}
      />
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
    gap: 14,
  },
  avatarTouchable: {
    position: 'relative',
  },
  cameraBadge: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 26,
    height: 26,
    borderRadius: 999,
    backgroundColor: COLORS.fitCoin,
    borderWidth: 2,
    borderColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryInfo: {
    flex: 1,
    gap: 3,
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
  coachPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  coachPillText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  changePhotoLink: {
    marginTop: 3,
  },
  changePhotoText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.fitCoin,
  },
  evolutionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.xp,
  },
  evolutionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  evolutionIconBox: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  evolutionTextGroup: {
    flex: 1,
    gap: 2,
  },
  evolutionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  evolutionSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 17,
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
  linkText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.xp,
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
  circumferenceSection: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
    gap: 10,
  },
  circumferenceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  circumferenceHeading: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  circumferenceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
  },
  circumferenceTile: {
    width: '48%',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 2,
  },
  circumferenceLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  circumferenceValue: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  circumferenceDelta: {
    fontSize: 11,
    fontWeight: '700',
  },
  addCircumferencePrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  addCircumferenceText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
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
