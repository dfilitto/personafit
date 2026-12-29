import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PersonaAvatar } from '../../components/PersonaAvatar';
import { XpProgressBar } from '../../components/XpProgressBar';
import { getPersonaByIdFromDb } from '../../data/repositories';
import { DIALOGUE_CONTEXTS, getPersonaDialogue } from '../../domain/dialogue';
import { COLORS } from '../../theme/colors';

const BONUS_LABELS = {
  first_persona_workout: 'Primeiro treino com esta persona (+30 FC / +60 XP)',
  streak_3: 'Bônus de 3 dias de ofensiva (+40 FC / +50 XP)',
  streak_7: 'Bônus de 7 dias de ofensiva (+100 FC / +150 XP)',
};

export default function WorkoutSummaryScreen() {
  const { payload } = useLocalSearchParams();
  const db = useSQLiteContext();
  const router = useRouter();

  const summary = useMemo(() => {
    try {
      const raw = Array.isArray(payload) ? payload[0] : payload;
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, [payload]);

  const [persona, setPersona] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadPersona() {
      if (!summary?.personaId) {
        return;
      }
      const loaded = await getPersonaByIdFromDb(db, summary.personaId);
      if (active) {
        setPersona(loaded);
      }
    }

    loadPersona();
    return () => {
      active = false;
    };
  }, [db, summary]);

  if (!summary) {
    return (
      <SafeAreaView style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Resumo do treino indisponível.</Text>
        <Pressable
          onPress={() => router.replace('/(tabs)')}
          style={styles.primaryButton}
        >
          <Text style={styles.primaryButtonText}>Voltar aos Treinos</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const totalFitCoinsGained =
    (summary.rewards?.fitCoins ?? 0) +
    (summary.achievementRewards?.fitCoins ?? 0);
  const totalXpGained =
    (summary.rewards?.xp ?? 0) + (summary.achievementRewards?.xp ?? 0);
  const accentColor = persona?.accentColor || COLORS.success;
  const completedQuote = persona
    ? getPersonaDialogue(persona, DIALOGUE_CONTEXTS.COMPLETED)
    : 'Treino concluído! Excelente trabalho!';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroBlock}>
          <View style={[styles.trophyRing, { borderColor: COLORS.fitCoin }]}>
            <MaterialCommunityIcons
              name="trophy"
              size={40}
              color={COLORS.fitCoin}
            />
          </View>
          <Text style={styles.kicker}>TREINO CONCLUÍDO!</Text>
          <Text style={styles.title}>{summary.workoutTitle}</Text>
          <Text style={styles.durationText}>
            Duração registrada:{' '}
            {Math.max(1, Math.round((summary.durationSeconds ?? 60) / 60))} min
          </Text>
        </View>

        {persona && (
          <View style={[styles.personaCard, { borderColor: accentColor }]}>
            <PersonaAvatar
              source={persona.avatar}
              size={58}
              accentColor={accentColor}
              borderWidth={2}
            />
            <View style={styles.personaTextGroup}>
              <Text style={[styles.personaName, { color: accentColor }]}>
                {persona.name}
              </Text>
              <Text style={styles.personaQuote}>“{completedQuote}”</Text>
            </View>
          </View>
        )}

        <View style={styles.rewardGrid}>
          <View style={[styles.rewardCard, { borderColor: COLORS.fitCoin }]}>
            <MaterialCommunityIcons
              name="circle-multiple"
              size={24}
              color={COLORS.fitCoin}
            />
            <Text style={[styles.rewardValue, { color: COLORS.fitCoin }]}>
              +{totalFitCoinsGained}
            </Text>
            <Text style={styles.rewardLabel}>FitCoins ganhos</Text>
          </View>

          <View style={[styles.rewardCard, { borderColor: COLORS.xp }]}>
            <MaterialCommunityIcons
              name="lightning-bolt"
              size={24}
              color={COLORS.xp}
            />
            <Text style={[styles.rewardValue, { color: COLORS.xp }]}>
              +{totalXpGained}
            </Text>
            <Text style={styles.rewardLabel}>XP acumulado</Text>
          </View>

          <View style={[styles.rewardCard, { borderColor: COLORS.danger }]}>
            <MaterialCommunityIcons
              name="fire"
              size={24}
              color={COLORS.danger}
            />
            <Text style={[styles.rewardValue, { color: COLORS.textPrimary }]}>
              {summary.streak}d
            </Text>
            <Text style={styles.rewardLabel}>Ofensiva atual</Text>
          </View>
        </View>

        <View style={styles.progressCard}>
          <XpProgressBar
            levelInfo={summary.levelInfo}
            accentColor={accentColor}
          />
          <Text style={styles.balanceFooter}>
            Novo saldo: {summary.newBalance} FitCoins
          </Text>
        </View>

        {summary.rewards?.bonusesApplied?.length > 0 && (
          <View style={styles.bonusesCard}>
            <Text style={styles.sectionHeading}>Bônus Aplicados</Text>
            {summary.rewards.bonusesApplied.map((bonusKey) => (
              <View key={bonusKey} style={styles.bonusRow}>
                <MaterialCommunityIcons
                  name="star-four-points"
                  size={15}
                  color={COLORS.fitCoin}
                />
                <Text style={styles.bonusText}>
                  {BONUS_LABELS[bonusKey] || bonusKey}
                </Text>
              </View>
            ))}
          </View>
        )}

        {summary.newlyUnlockedAchievements?.length > 0 && (
          <View style={styles.achievementsCard}>
            <Text style={styles.sectionHeading}>
              Conquistas Desbloqueadas!
            </Text>
            {summary.newlyUnlockedAchievements.map((achievement) => (
              <View key={achievement.id} style={styles.achievementRow}>
                <View
                  style={[
                    styles.achievementIcon,
                    { borderColor: achievement.accentColor },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={achievement.icon}
                    size={20}
                    color={achievement.accentColor}
                  />
                </View>
                <View style={styles.achievementInfo}>
                  <Text style={styles.achievementTitle}>
                    {achievement.title}
                  </Text>
                  <Text style={styles.achievementReward}>
                    +{achievement.rewardFitCoins} FitCoins • +
                    {achievement.rewardXp} XP
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          onPress={() => router.replace('/(tabs)/achievements')}
          style={styles.secondaryButton}
        >
          <Text style={styles.secondaryButtonText}>Ver Conquistas</Text>
        </Pressable>

        <Pressable
          onPress={() => router.replace('/(tabs)')}
          style={[styles.primaryButton, { backgroundColor: COLORS.fitCoin }]}
        >
          <Text style={styles.primaryButtonText}>Voltar aos Treinos</Text>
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
  emptyContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 14,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 15,
  },
  container: {
    padding: 20,
    paddingBottom: 28,
    gap: 16,
  },
  heroBlock: {
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  trophyRing: {
    width: 82,
    height: 82,
    borderRadius: 999,
    borderWidth: 2,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  kicker: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: COLORS.fitCoin,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  durationText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  personaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1.5,
  },
  personaTextGroup: {
    flex: 1,
    gap: 3,
  },
  personaName: {
    fontSize: 13,
    fontWeight: '800',
  },
  personaQuote: {
    fontSize: 13,
    fontStyle: 'italic',
    color: COLORS.textPrimary,
    lineHeight: 19,
  },
  rewardGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  rewardCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderWidth: 1,
    alignItems: 'center',
    gap: 4,
  },
  rewardValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  rewardLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontWeight: '600',
  },
  progressCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  balanceFooter: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.fitCoin,
    textAlign: 'right',
  },
  bonusesCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  bonusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bonusText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 17,
  },
  achievementsCard: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.fitCoin,
    gap: 10,
  },
  achievementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  achievementIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1.5,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  achievementInfo: {
    flex: 1,
    gap: 2,
  },
  achievementTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  achievementReward: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.fitCoin,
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
    paddingHorizontal: 16,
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
    fontSize: 13,
  },
  primaryButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 14,
    backgroundColor: COLORS.fitCoin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: COLORS.background,
    fontWeight: '800',
    fontSize: 14,
  },
});
