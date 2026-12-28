import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PersonaAvatar } from '../components/PersonaAvatar';
import { PERSONAS } from '../data/catalog/personas';
import { COLORS } from '../theme/colors';

export default function HomeScreen() {
  const [selectedId, setSelectedId] = useState('ze_piquenique');
  const activePersona =
    PERSONAS.find((persona) => persona.id === selectedId) || PERSONAS[0];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>PersonaFit</Text>
            <Text style={styles.subtitle}>Escolha seu alter ego de treino</Text>
          </View>
          <View style={styles.coinBadge}>
            <MaterialCommunityIcons
              name="circle-multiple"
              size={16}
              color={COLORS.fitCoin}
            />
            <Text style={styles.coinText}>0 FitCoins</Text>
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
              dimmed={activePersona.comingSoon}
            />
            <View style={styles.heroTitleGroup}>
              <Text style={styles.heroName}>{activePersona.name}</Text>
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
            <Text style={styles.quoteText}>
              “{activePersona.dialogues.welcome[0]}”
            </Text>
          </View>

          <Text style={styles.psychologyText}>{activePersona.psychology}</Text>
        </View>

        <Text style={styles.sectionTitle}>Elenco de Personas</Text>

        {PERSONAS.map((persona) => {
          const isSelected = persona.id === activePersona.id;
          return (
            <Pressable
              key={persona.id}
              onPress={() => setSelectedId(persona.id)}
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
                dimmed={persona.comingSoon}
              />
              <View style={styles.cardBody}>
                <Text style={styles.cardName}>{persona.name}</Text>
                <Text style={styles.cardMeta}>
                  {persona.subtitle} • {persona.style}
                </Text>
              </View>
              <View style={styles.costPill}>
                {!persona.comingSoon && persona.unlockCost > 0 && (
                  <MaterialCommunityIcons
                    name="circle-multiple"
                    size={13}
                    color={COLORS.fitCoin}
                  />
                )}
                <Text style={styles.costText}>
                  {persona.comingSoon
                    ? 'Em breve'
                    : persona.unlockCost === 0
                      ? 'Grátis'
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
  heroName: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 8,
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
