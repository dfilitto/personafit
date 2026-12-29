import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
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

import { PersonaAvatar } from '../../components/PersonaAvatar';
import {
  getPersonasWithStatus,
  getUserProfile,
  setActivePersona,
  unlockPersona,
} from '../../data/repositories';
import { COLORS } from '../../theme/colors';

export default function PersonasTabScreen() {
  const db = useSQLiteContext();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState(null);
  const [personas, setPersonas] = useState([]);

  const loadData = useCallback(async () => {
    const profile = await getUserProfile(db);
    if (!profile) {
      setLoading(false);
      return;
    }
    const list = await getPersonasWithStatus(db, profile.id);
    setUserProfile(profile);
    setPersonas(list);
    setLoading(false);
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  async function handleActivate(persona) {
    if (!userProfile) {
      return;
    }
    await setActivePersona(db, userProfile.id, persona.id);
    await loadData();
    router.push('/(tabs)');
  }

  function handleUnlockPress(persona) {
    if (!userProfile) {
      return;
    }

    if (userProfile.fitCoinsBalance < persona.unlockCost) {
      const missing = persona.unlockCost - userProfile.fitCoinsBalance;
      Alert.alert(
        'FitCoins insuficientes',
        `Você precisa de mais ${missing} FitCoins para destravar ${persona.name}. Conclua treinos e conquistas para acumular!`
      );
      return;
    }

    Alert.alert(
      `Destravar ${persona.name}?`,
      `Isso vai utilizar ${persona.unlockCost} FitCoins do seu saldo atual (${userProfile.fitCoinsBalance} FitCoins).`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Destravar',
          onPress: async () => {
            const result = await unlockPersona(db, userProfile.id, persona.id);
            if (!result.unlocked) {
              Alert.alert(
                'Não foi possível destravar',
                'Verifique seu saldo de FitCoins e tente novamente.'
              );
              return;
            }

            await setActivePersona(db, userProfile.id, persona.id);
            await loadData();

            const achievementMsg =
              result.newlyUnlockedAchievements?.length > 0
                ? `\n\nNova conquista: ${result.newlyUnlockedAchievements
                    .map((a) => `${a.title} (+${a.rewardFitCoins} FC)`)
                    .join(', ')}`
                : '';

            Alert.alert(
              `${persona.name} liberada!`,
              `Agora ${persona.name} é sua persona ativa.${achievementMsg}`,
              [
                {
                  text: 'Ver treinos',
                  onPress: () => router.push('/(tabs)'),
                },
              ]
            );
          },
        },
      ]
    );
  }

  if (loading || !userProfile) {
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
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title}>Personas & Loja</Text>
            <Text style={styles.subtitle}>
              Escolha seu alter ego ou use FitCoins para destravar novos estilos
            </Text>
          </View>
          <View style={styles.coinBadge}>
            <MaterialCommunityIcons
              name="circle-multiple"
              size={16}
              color={COLORS.fitCoin}
            />
            <Text style={styles.coinText}>{userProfile.fitCoinsBalance}</Text>
          </View>
        </View>

        {personas.map((persona) => {
          const isActive = userProfile.activePersonaId === persona.id;
          const canAfford = userProfile.fitCoinsBalance >= persona.unlockCost;
          const sampleQuote = persona.dialogues?.welcome?.[0] || '';

          return (
            <View
              key={persona.id}
              style={[
                styles.card,
                isActive && {
                  borderColor: persona.accentColor,
                  backgroundColor: COLORS.surfaceElevated,
                },
              ]}
            >
              <View style={styles.cardTop}>
                <PersonaAvatar
                  source={persona.avatar}
                  size={68}
                  accentColor={
                    persona.isUnlocked ? persona.accentColor : COLORS.border
                  }
                  borderWidth={isActive ? 2.5 : 1.5}
                  dimmed={persona.comingSoon || !persona.isUnlocked}
                />
                <View style={styles.cardInfo}>
                  <View style={styles.nameRow}>
                    <Text style={styles.cardName}>{persona.name}</Text>
                    {isActive && (
                      <View
                        style={[
                          styles.activeTag,
                          { borderColor: persona.accentColor },
                        ]}
                      >
                        <Text
                          style={[
                            styles.activeTagText,
                            { color: persona.accentColor },
                          ]}
                        >
                          Ativa
                        </Text>
                      </View>
                    )}
                  </View>

                  <Text
                    style={[styles.cardStyle, { color: persona.accentColor }]}
                  >
                    {persona.subtitle} • {persona.style}
                  </Text>
                  <Text style={styles.cardMeta}>
                    Nível: {persona.difficulty}
                    {persona.workoutCount > 0
                      ? ` • ${persona.workoutCount} fichas`
                      : ''}
                  </Text>
                </View>
              </View>

              <Text style={styles.psychology}>{persona.psychology}</Text>

              {sampleQuote.length > 0 && (
                <View style={styles.quoteBox}>
                  <Text style={styles.quoteText}>“{sampleQuote}”</Text>
                </View>
              )}

              <View style={styles.cardFooter}>
                {persona.comingSoon ? (
                  <View style={styles.disabledButton}>
                    <MaterialCommunityIcons
                      name="clock-outline"
                      size={16}
                      color={COLORS.textMuted}
                    />
                    <Text style={styles.disabledButtonText}>
                      Chega na v1.1
                    </Text>
                  </View>
                ) : persona.isUnlocked ? (
                  isActive ? (
                    <Pressable
                      onPress={() => router.push('/(tabs)')}
                      style={[
                        styles.actionButton,
                        { backgroundColor: persona.accentColor },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name="dumbbell"
                        size={17}
                        color={COLORS.background}
                      />
                      <Text style={styles.actionButtonDarkText}>
                        Treinar com {persona.name}
                      </Text>
                    </Pressable>
                  ) : (
                    <Pressable
                      onPress={() => handleActivate(persona)}
                      style={[
                        styles.outlineButton,
                        { borderColor: persona.accentColor },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name="check-circle-outline"
                        size={17}
                        color={persona.accentColor}
                      />
                      <Text
                        style={[
                          styles.outlineButtonText,
                          { color: persona.accentColor },
                        ]}
                      >
                        Ativar {persona.name}
                      </Text>
                    </Pressable>
                  )
                ) : (
                  <Pressable
                    onPress={() => handleUnlockPress(persona)}
                    style={[
                      styles.actionButton,
                      canAfford
                        ? { backgroundColor: COLORS.fitCoin }
                        : styles.lockedButton,
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={canAfford ? 'lock-open-variant' : 'lock-outline'}
                      size={17}
                      color={canAfford ? COLORS.background : COLORS.fitCoin}
                    />
                    <Text
                      style={
                        canAfford
                          ? styles.actionButtonDarkText
                          : styles.lockedButtonText
                      }
                    >
                      {canAfford
                        ? `Destravar por ${persona.unlockCost} FitCoins`
                        : `Custa ${persona.unlockCost} FitCoins (faltam ${persona.unlockCost - userProfile.fitCoinsBalance})`}
                    </Text>
                  </Pressable>
                )}
              </View>
            </View>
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
  },
  container: {
    padding: 20,
    paddingBottom: 32,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerText: {
    flex: 1,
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
    lineHeight: 18,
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
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    gap: 12,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardInfo: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardName: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  activeTag: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  activeTagText: {
    fontSize: 10,
    fontWeight: '800',
  },
  cardStyle: {
    fontSize: 12,
    fontWeight: '600',
  },
  cardMeta: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  psychology: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  quoteBox: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 10,
  },
  quoteText: {
    fontSize: 12,
    fontStyle: 'italic',
    color: COLORS.textPrimary,
    lineHeight: 18,
  },
  cardFooter: {
    paddingTop: 2,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  actionButtonDarkText: {
    color: COLORS.background,
    fontWeight: '800',
    fontSize: 14,
  },
  outlineButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    backgroundColor: COLORS.background,
  },
  outlineButtonText: {
    fontWeight: '800',
    fontSize: 14,
  },
  lockedButton: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  lockedButtonText: {
    color: COLORS.fitCoin,
    fontWeight: '700',
    fontSize: 13,
  },
  disabledButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: COLORS.background,
  },
  disabledButtonText: {
    color: COLORS.textMuted,
    fontWeight: '700',
    fontSize: 13,
  },
});
