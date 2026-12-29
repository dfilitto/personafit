import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { XpProgressBar } from '../../components/XpProgressBar';
import {
  getAchievementsWithProgress,
  getFitCoinTransactions,
  getUserProfile,
  getUserStats,
} from '../../data/repositories';
import { COLORS } from '../../theme/colors';
import { formatShortDate } from '../../utils/format';

export default function AchievementsTabScreen() {
  const db = useSQLiteContext();

  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [achievementsData, setAchievementsData] = useState(null);
  const [transactions, setTransactions] = useState([]);

  const loadData = useCallback(async () => {
    const profile = await getUserProfile(db);
    if (!profile) {
      setLoading(false);
      return;
    }

    const [loadedStats, loadedAchievements, loadedTx] = await Promise.all([
      getUserStats(db, profile.id),
      getAchievementsWithProgress(db, profile.id),
      getFitCoinTransactions(db, profile.id, 15),
    ]);

    setUserProfile(profile);
    setStats(loadedStats);
    setAchievementsData(loadedAchievements);
    setTransactions(loadedTx);
    setLoading(false);
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  if (loading || !userProfile || !achievementsData) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.fitCoin} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View>
          <Text style={styles.title}>Conquistas & FitCoins</Text>
          <Text style={styles.subtitle}>
            Acompanhe sua carteira, medalhas e evolução de nível
          </Text>
        </View>

        <View style={styles.walletCard}>
          <View style={styles.walletHeader}>
            <View>
              <Text style={styles.walletLabel}>SALDO DISPONÍVEL</Text>
              <View style={styles.balanceRow}>
                <MaterialCommunityIcons
                  name="circle-multiple"
                  size={28}
                  color={COLORS.fitCoin}
                />
                <Text style={styles.balanceValue}>
                  {userProfile.fitCoinsBalance}
                </Text>
                <Text style={styles.balanceUnit}>FitCoins</Text>
              </View>
            </View>
            <View style={styles.totalEarnedBox}>
              <Text style={styles.totalEarnedLabel}>Total ganho</Text>
              <Text style={styles.totalEarnedValue}>
                +{stats?.totalFitCoinsEarned ?? 0} FC
              </Text>
            </View>
          </View>

          <XpProgressBar
            levelInfo={userProfile.levelInfo}
            accentColor={COLORS.xp}
          />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Mural de Conquistas</Text>
          <Text style={styles.sectionCount}>
            {achievementsData.unlockedCount} / {achievementsData.totalCount}
          </Text>
        </View>

        {achievementsData.items.map((item) => {
          const percent = Math.round(item.ratio * 100);
          return (
            <View
              key={item.id}
              style={[
                styles.achievementCard,
                item.isUnlocked && {
                  borderColor: item.accentColor,
                  backgroundColor: COLORS.surfaceElevated,
                },
              ]}
            >
              <View
                style={[
                  styles.achievementIconBox,
                  {
                    borderColor: item.isUnlocked
                      ? item.accentColor
                      : COLORS.border,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name={item.icon}
                  size={24}
                  color={item.isUnlocked ? item.accentColor : COLORS.textMuted}
                />
              </View>

              <View style={styles.achievementBody}>
                <View style={styles.achievementTitleRow}>
                  <Text style={styles.achievementTitle}>{item.title}</Text>
                  {item.isUnlocked ? (
                    <View
                      style={[
                        styles.unlockedPill,
                        { backgroundColor: 'rgba(34, 197, 94, 0.16)' },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name="check"
                        size={12}
                        color={COLORS.success}
                      />
                      <Text style={styles.unlockedPillText}>Conquistada</Text>
                    </View>
                  ) : (
                    <Text style={styles.rewardTag}>
                      +{item.rewardFitCoins} FC
                    </Text>
                  )}
                </View>

                <Text style={styles.achievementDesc}>{item.description}</Text>

                <View style={styles.progressRow}>
                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${percent}%`,
                          backgroundColor: item.isUnlocked
                            ? COLORS.success
                            : item.accentColor,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.progressText}>
                    {item.current}/{item.target}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Extrato de FitCoins</Text>
          <Text style={styles.sectionCount}>Últimas movimentações</Text>
        </View>

        {transactions.length === 0 ? (
          <View style={styles.emptyCard}>
            <MaterialCommunityIcons
              name="wallet-outline"
              size={28}
              color={COLORS.textMuted}
            />
            <Text style={styles.emptyTitle}>Nenhuma movimentação ainda</Text>
            <Text style={styles.emptyText}>
              Conclua seu primeiro treino para ganhar FitCoins e desbloquear a
              conquista Primeiro Passo!
            </Text>
          </View>
        ) : (
          <View style={styles.txCard}>
            {transactions.map((tx, index) => {
              const isCredit = tx.amount >= 0;
              return (
                <View
                  key={tx.id}
                  style={[
                    styles.txRow,
                    index > 0 && styles.txDivider,
                  ]}
                >
                  <View style={styles.txInfo}>
                    <Text style={styles.txDesc}>{tx.description}</Text>
                    <Text style={styles.txDate}>
                      {formatShortDate(tx.createdAt)}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.txAmount,
                      { color: isCredit ? COLORS.fitCoin : COLORS.danger },
                    ]}
                  >
                    {isCredit ? `+${tx.amount}` : tx.amount} FC
                  </Text>
                </View>
              );
            })}
          </View>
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
  walletCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1.5,
    borderColor: COLORS.fitCoin,
    gap: 16,
  },
  walletHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 12,
  },
  walletLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.textMuted,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  balanceValue: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.fitCoin,
  },
  balanceUnit: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginTop: 6,
  },
  totalEarnedBox: {
    alignItems: 'flex-end',
  },
  totalEarnedLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  totalEarnedValue: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.success,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 6,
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
  achievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  achievementIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  achievementBody: {
    flex: 1,
    gap: 5,
  },
  achievementTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  achievementTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    flexShrink: 1,
  },
  unlockedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  unlockedPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.success,
  },
  rewardTag: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.fitCoin,
  },
  achievementDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 17,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  progressTrack: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    backgroundColor: COLORS.background,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  progressText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textMuted,
    minWidth: 36,
    textAlign: 'right',
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  emptyText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  txCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 12,
  },
  txDivider: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  txInfo: {
    flex: 1,
    gap: 2,
  },
  txDesc: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  txDate: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  txAmount: {
    fontSize: 13,
    fontWeight: '800',
  },
});
