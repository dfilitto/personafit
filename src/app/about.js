import { MaterialCommunityIcons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { Image } from 'expo-image';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COLORS } from '../theme/colors';

const APP_ICON = require('../../assets/icon.png');
const PRIVACY_POLICY_URL =
  'https://github.com/dfilitto/personafit/blob/main/docs/PRIVACY_POLICY.md';
const REPO_URL = 'https://github.com/dfilitto/personafit';

export default function AboutScreen() {
  const appVersion = Constants.expoConfig?.version || '1.0.0';

  async function openLink(url) {
    try {
      await Linking.openURL(url);
    } catch {
      // Ignore if device cannot open external URL
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <View style={styles.iconFrame}>
            <Image source={APP_ICON} style={styles.iconImage} contentFit="cover" />
          </View>
          <Text style={styles.appName}>PersonaFit</Text>
          <Text style={styles.tagline}>Treine com personalidade</Text>
          <View style={styles.versionPill}>
            <Text style={styles.versionText}>Versão {appVersion}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons
              name="shield-lock-outline"
              size={20}
              color={COLORS.success}
            />
            <Text style={styles.cardTitle}>Privacidade Local-First</Text>
          </View>
          <Text style={styles.cardBody}>
            Na versão 1.0, todos os seus dados — perfil, foto escolhida,
            medidas corporais, treinos, conquistas e FitCoins — ficam salvos
            exclusivamente no banco local do seu celular (SQLite). Não coletamos
            nem compartilhamos seus dados com terceiros.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons
              name="cellphone-cog"
              size={20}
              color={COLORS.xp}
            />
            <Text style={styles.cardTitle}>Permissões e Recursos</Text>
          </View>
          <Text style={styles.cardBody}>
            • Câmera e Galeria: opcionais, usadas apenas se você optar por
            colocar uma foto real no seu perfil.{'\n'}
            • Tela Ativa e Vibração: usadas no player de treino para manter o
            cronômetro visível e oferecer retorno tátil nas séries.{'\n'}
            • Vídeos do YouTube: reproduzidos sob demanda no modo de privacidade
            aprimorada (`youtube-nocookie.com`).
          </Text>
        </View>

        <View style={[styles.card, { borderColor: COLORS.fitCoin }]}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons
              name="heart-pulse"
              size={20}
              color={COLORS.fitCoin}
            />
            <Text style={styles.cardTitle}>Aviso de Saúde e Segurança</Text>
          </View>
          <Text style={styles.cardBody}>
            O PersonaFit oferece sugestões educativas de treino e acompanhamento
            pessoal. Este aplicativo não substitui avaliação médica ou
            orientação de profissional de Educação Física. Respeite seus limites
            e consulte um especialista antes de iniciar atividades intensas.
          </Text>
        </View>

        <View style={styles.linksSection}>
          <Pressable
            onPress={() => openLink(PRIVACY_POLICY_URL)}
            style={styles.linkButton}
          >
            <MaterialCommunityIcons
              name="file-document-outline"
              size={18}
              color={COLORS.fitCoin}
            />
            <Text style={styles.linkButtonText}>
              Ler Política de Privacidade completa
            </Text>
            <MaterialCommunityIcons
              name="open-in-new"
              size={16}
              color={COLORS.textMuted}
            />
          </Pressable>

          <Pressable
            onPress={() => openLink(REPO_URL)}
            style={styles.linkButton}
          >
            <MaterialCommunityIcons
              name="github"
              size={18}
              color={COLORS.textPrimary}
            />
            <Text style={styles.linkButtonText}>
              Projeto & Suporte no GitHub
            </Text>
            <MaterialCommunityIcons
              name="open-in-new"
              size={16}
              color={COLORS.textMuted}
            />
          </Pressable>
        </View>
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
    paddingBottom: 36,
    gap: 14,
  },
  hero: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
  },
  iconFrame: {
    width: 88,
    height: 88,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: COLORS.fitCoin,
    marginBottom: 4,
  },
  iconImage: {
    width: '100%',
    height: '100%',
  },
  appName: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  tagline: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  versionPill: {
    marginTop: 4,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  versionText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  cardBody: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  linksSection: {
    gap: 10,
    marginTop: 4,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  linkButtonText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
});
