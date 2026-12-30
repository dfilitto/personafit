import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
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

import { WeightEvolutionChart } from '../components/WeightEvolutionChart';
import {
  addBodyMeasurement,
  deleteBodyMeasurement,
  getBodyMeasurements,
  getUserProfile,
} from '../data/repositories';
import {
  formatDecimalBr,
  formatSignedDelta,
  summarizeMeasurements,
} from '../domain/measurements';
import { COLORS } from '../theme/colors';
import { formatShortDate } from '../utils/format';

export default function MeasurementsScreen() {
  const db = useSQLiteContext();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedMetricKey, setSelectedMetricKey] = useState('weightKg');

  const [userProfile, setUserProfile] = useState(null);
  const [measurements, setMeasurements] = useState([]);

  const [weightKg, setWeightKg] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [waistCm, setWaistCm] = useState('');
  const [chestCm, setChestCm] = useState('');
  const [armCm, setArmCm] = useState('');
  const [hipCm, setHipCm] = useState('');
  const [note, setNote] = useState('');

  const loadData = useCallback(async () => {
    const profile = await getUserProfile(db);
    if (!profile) {
      setLoading(false);
      return;
    }

    const rows = await getBodyMeasurements(db, profile.id, 60);
    setUserProfile(profile);
    setMeasurements(rows);
    setHeightCm(profile.heightCm ? String(profile.heightCm) : '');
    if (rows.length === 0) {
      setShowForm(true);
    }
    setLoading(false);
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const summary = summarizeMeasurements(measurements);
  const { metricsByKey } = summary;

  function handlePrefillLatest() {
    if (metricsByKey.weightKg.latestValue !== null) {
      setWeightKg(formatDecimalBr(metricsByKey.weightKg.latestValue));
    }
    if (metricsByKey.waistCm.latestValue !== null) {
      setWaistCm(formatDecimalBr(metricsByKey.waistCm.latestValue));
    }
    if (metricsByKey.chestCm.latestValue !== null) {
      setChestCm(formatDecimalBr(metricsByKey.chestCm.latestValue));
    }
    if (metricsByKey.armCm.latestValue !== null) {
      setArmCm(formatDecimalBr(metricsByKey.armCm.latestValue));
    }
    if (metricsByKey.hipCm.latestValue !== null) {
      setHipCm(formatDecimalBr(metricsByKey.hipCm.latestValue));
    }
  }

  async function handleAddMeasurement() {
    if (!userProfile || saving) {
      return;
    }

    const parsedWeight = Number.parseFloat(weightKg.replace(',', '.'));
    if (!Number.isFinite(parsedWeight) || parsedWeight < 20 || parsedWeight > 350) {
      Alert.alert(
        'Peso inválido',
        'Informe um peso válido em kg (ex.: 78,5) para registrar a medição.'
      );
      return;
    }

    setSaving(true);
    try {
      await addBodyMeasurement(db, {
        userId: userProfile.id,
        weightKg: parsedWeight,
        heightCm: heightCm || null,
        waistCm: waistCm || null,
        chestCm: chestCm || null,
        armCm: armCm || null,
        hipCm: hipCm || null,
        note,
      });

      setWeightKg('');
      setWaistCm('');
      setChestCm('');
      setArmCm('');
      setHipCm('');
      setNote('');
      setShowForm(false);

      await loadData();
    } finally {
      setSaving(false);
    }
  }

  function handleDeleteMeasurement(entry) {
    if (!userProfile) {
      return;
    }

    Alert.alert(
      'Remover medição?',
      `Deseja excluir o registro de ${formatDecimalBr(entry.weightKg)} kg (${formatShortDate(entry.recordedAt)})?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            await deleteBodyMeasurement(db, userProfile.id, entry.id);
            await loadData();
          },
        },
      ]
    );
  }

  if (loading || !userProfile) {
    return (
      <SafeAreaView style={styles.loadingContainer} edges={['bottom']}>
        <ActivityIndicator size="large" color={COLORS.fitCoin} />
      </SafeAreaView>
    );
  }

  const latestWeightPlaceholder =
    metricsByKey.weightKg.latestValue !== null
      ? `Último: ${formatDecimalBr(metricsByKey.weightKg.latestValue)}`
      : 'Ex.: 77,8';
  const latestWaistPlaceholder =
    metricsByKey.waistCm.latestValue !== null
      ? `Último: ${formatDecimalBr(metricsByKey.waistCm.latestValue)}`
      : 'Ex.: 84';
  const latestChestPlaceholder =
    metricsByKey.chestCm.latestValue !== null
      ? `Último: ${formatDecimalBr(metricsByKey.chestCm.latestValue)}`
      : 'Ex.: 98';
  const latestArmPlaceholder =
    metricsByKey.armCm.latestValue !== null
      ? `Último: ${formatDecimalBr(metricsByKey.armCm.latestValue)}`
      : 'Ex.: 35';
  const latestHipPlaceholder =
    metricsByKey.hipCm.latestValue !== null
      ? `Último: ${formatDecimalBr(metricsByKey.hipCm.latestValue)}`
      : 'Ex.: 96';

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.topActionRow}>
            <View style={styles.topTextGroup}>
              <Text style={styles.heading}>Seu Avanço Corporal</Text>
              <Text style={styles.subHeading}>
                Todas as medidas mantêm histórico e evolução próprios
              </Text>
            </View>
            <Pressable
              onPress={() => setShowForm((prev) => !prev)}
              style={styles.newBtn}
            >
              <MaterialCommunityIcons
                name={showForm ? 'close' : 'plus'}
                size={18}
                color={COLORS.background}
              />
              <Text style={styles.newBtnText}>
                {showForm ? 'Fechar' : 'Medir'}
              </Text>
            </Pressable>
          </View>

          {showForm && (
            <View style={styles.formCard}>
              <View style={styles.formHeaderRow}>
                <Text style={styles.formTitle}>Registrar Nova Medição</Text>
                {summary.count > 0 && (
                  <Pressable
                    onPress={handlePrefillLatest}
                    style={styles.prefillBtn}
                  >
                    <MaterialCommunityIcons
                      name="history"
                      size={13}
                      color={COLORS.xp}
                    />
                    <Text style={styles.prefillBtnText}>
                      Repetir últimas
                    </Text>
                  </Pressable>
                )}
              </View>

              <View style={styles.row2}>
                <View style={styles.field}>
                  <Text style={styles.label}>Peso (kg) *</Text>
                  <TextInput
                    value={weightKg}
                    onChangeText={setWeightKg}
                    placeholder={latestWeightPlaceholder}
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="decimal-pad"
                    maxLength={5}
                    style={styles.input}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>Altura (cm)</Text>
                  <TextInput
                    value={heightCm}
                    onChangeText={setHeightCm}
                    placeholder="Ex.: 175"
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="number-pad"
                    maxLength={3}
                    style={styles.input}
                  />
                </View>
              </View>

              <Text style={styles.optionalDivider}>
                CIRCUNFERÊNCIAS OPCIONAIS (CM) — DEIXE EM BRANCO SE NÃO MEDIU HOJE
              </Text>

              <View style={styles.row2}>
                <View style={styles.field}>
                  <Text style={styles.label}>Cintura (cm)</Text>
                  <TextInput
                    value={waistCm}
                    onChangeText={setWaistCm}
                    placeholder={latestWaistPlaceholder}
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="decimal-pad"
                    maxLength={5}
                    style={styles.input}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>Peitoral (cm)</Text>
                  <TextInput
                    value={chestCm}
                    onChangeText={setChestCm}
                    placeholder={latestChestPlaceholder}
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="decimal-pad"
                    maxLength={5}
                    style={styles.input}
                  />
                </View>
              </View>

              <View style={styles.row2}>
                <View style={styles.field}>
                  <Text style={styles.label}>Braço (cm)</Text>
                  <TextInput
                    value={armCm}
                    onChangeText={setArmCm}
                    placeholder={latestArmPlaceholder}
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="decimal-pad"
                    maxLength={5}
                    style={styles.input}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>Quadril (cm)</Text>
                  <TextInput
                    value={hipCm}
                    onChangeText={setHipCm}
                    placeholder={latestHipPlaceholder}
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="decimal-pad"
                    maxLength={5}
                    style={styles.input}
                  />
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Observação (opcional)</Text>
                <TextInput
                  value={note}
                  onChangeText={setNote}
                  placeholder="Ex.: Fim do primeiro mês com Zé Chorão"
                  placeholderTextColor={COLORS.textMuted}
                  maxLength={100}
                  style={styles.input}
                />
              </View>

              <Pressable
                onPress={handleAddMeasurement}
                disabled={saving}
                style={styles.submitBtn}
              >
                <MaterialCommunityIcons
                  name="check-circle-outline"
                  size={18}
                  color={COLORS.background}
                />
                <Text style={styles.submitBtnText}>
                  {saving ? 'Salvando...' : 'Salvar Medição'}
                </Text>
              </Pressable>
            </View>
          )}

          {summary.availableMetrics.length > 0 && (
            <>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Resumo Atual por Medida</Text>
                <Text style={styles.sectionCount}>Toque para ver no gráfico</Text>
              </View>

              <View style={styles.metricsGrid}>
                {summary.availableMetrics.map((metric) => {
                  const deltaText = formatSignedDelta(
                    metric.deltaFromStart,
                    metric.unit
                  );
                  const isFocused = metric.key === selectedMetricKey;

                  return (
                    <Pressable
                      key={metric.key}
                      onPress={() => setSelectedMetricKey(metric.key)}
                      style={[
                        styles.metricCard,
                        isFocused && {
                          borderColor: metric.color,
                          backgroundColor: COLORS.surfaceElevated,
                        },
                      ]}
                    >
                      <View style={styles.metricCardHeader}>
                        <Text style={styles.metricKicker}>
                          {metric.label.toUpperCase()}
                        </Text>
                        <View
                          style={[
                            styles.metricDot,
                            { backgroundColor: metric.color },
                          ]}
                        />
                      </View>

                      <Text style={styles.metricValue}>
                        {formatDecimalBr(metric.latestValue)}
                        {metric.unit ? ` ${metric.unit}` : ''}
                      </Text>

                      <Text
                        style={[
                          styles.metricDelta,
                          deltaText
                            ? { color: metric.color }
                            : { color: COLORS.textMuted },
                        ]}
                      >
                        {deltaText
                          ? `${deltaText} desde o início`
                          : '1º registro'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <WeightEvolutionChart
                availableMetrics={summary.availableMetrics}
                selectedMetricKey={selectedMetricKey}
                onSelectMetric={setSelectedMetricKey}
              />
            </>
          )}

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Histórico de Medições</Text>
            <Text style={styles.sectionCount}>
              {measurements.length}{' '}
              {measurements.length === 1 ? 'registro' : 'registros'}
            </Text>
          </View>

          {measurements.length === 0 ? (
            <View style={styles.emptyCard}>
              <MaterialCommunityIcons
                name="scale-bathroom"
                size={32}
                color={COLORS.textMuted}
              />
              <Text style={styles.emptyTitle}>Nenhuma medição registrada</Text>
              <Text style={styles.emptyText}>
                Adicione sua primeira medição acima para começar a acompanhar
                sua evolução de peso, IMC e circunferências!
              </Text>
            </View>
          ) : (
            measurements.map((entry) => {
              const deltaText = formatSignedDelta(entry.deltaWeightKg, 'kg');
              const extraMeasures = [
                entry.waistCm && `Cintura ${formatDecimalBr(entry.waistCm)} cm`,
                entry.chestCm && `Peitoral ${formatDecimalBr(entry.chestCm)} cm`,
                entry.armCm && `Braço ${formatDecimalBr(entry.armCm)} cm`,
                entry.hipCm && `Quadril ${formatDecimalBr(entry.hipCm)} cm`,
              ].filter(Boolean);

              return (
                <View key={entry.id} style={styles.entryCard}>
                  <View style={styles.entryTop}>
                    <View>
                      <View style={styles.entryWeightRow}>
                        <Text style={styles.entryWeight}>
                          {formatDecimalBr(entry.weightKg)} kg
                        </Text>
                        {deltaText ? (
                          <View style={styles.deltaPill}>
                            <Text style={styles.deltaPillText}>
                              {deltaText}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                      <Text style={styles.entryDate}>
                        {formatShortDate(entry.recordedAt)}
                        {entry.bmi
                          ? ` • IMC ${formatDecimalBr(entry.bmi)}`
                          : ''}
                      </Text>
                    </View>

                    <Pressable
                      onPress={() => handleDeleteMeasurement(entry)}
                      style={styles.deleteBtn}
                      hitSlop={8}
                    >
                      <MaterialCommunityIcons
                        name="trash-can-outline"
                        size={18}
                        color={COLORS.textMuted}
                      />
                    </Pressable>
                  </View>

                  {extraMeasures.length > 0 && (
                    <View style={styles.extraWrap}>
                      {extraMeasures.map((label) => (
                        <View key={label} style={styles.extraChip}>
                          <Text style={styles.extraChipText}>{label}</Text>
                        </View>
                      ))}
                    </View>
                  )}

                  {entry.note ? (
                    <Text style={styles.entryNote}>“{entry.note}”</Text>
                  ) : null}
                </View>
              );
            })
          )}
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
  topActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  topTextGroup: {
    flex: 1,
  },
  heading: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  subHeading: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.fitCoin,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  newBtnText: {
    color: COLORS.background,
    fontSize: 13,
    fontWeight: '800',
  },
  formCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1.5,
    borderColor: COLORS.fitCoin,
    gap: 12,
  },
  formHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  formTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  prefillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  prefillBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.xp,
  },
  optionalDivider: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  row2: {
    flexDirection: 'row',
    gap: 10,
  },
  field: {
    flex: 1,
    gap: 5,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.success,
    paddingVertical: 13,
    borderRadius: 14,
    marginTop: 4,
  },
  submitBtnText: {
    color: COLORS.background,
    fontSize: 14,
    fontWeight: '800',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  sectionCount: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  metricCard: {
    width: '48.3%',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  metricCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metricKicker: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: COLORS.textMuted,
  },
  metricDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  metricDelta: {
    fontSize: 11,
    fontWeight: '700',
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
  entryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  entryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  entryWeightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  entryWeight: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  deltaPill: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  deltaPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.xp,
  },
  entryDate: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  deleteBtn: {
    padding: 4,
  },
  extraWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  extraChip: {
    backgroundColor: COLORS.background,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  extraChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  entryNote: {
    fontSize: 12,
    fontStyle: 'italic',
    color: COLORS.textSecondary,
  },
});
