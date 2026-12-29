import { Redirect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getUserProfile } from '../data/repositories';
import { COLORS } from '../theme/colors';

export default function EntryGateScreen() {
  const db = useSQLiteContext();
  const [targetRoute, setTargetRoute] = useState(null);

  useEffect(() => {
    let active = true;

    async function resolveStartRoute() {
      const profile = await getUserProfile(db);
      if (!active) {
        return;
      }
      if (profile && profile.onboardingCompleted) {
        setTargetRoute('/(tabs)');
      } else {
        setTargetRoute('/onboarding');
      }
    }

    resolveStartRoute();

    return () => {
      active = false;
    };
  }, [db]);

  if (targetRoute) {
    return <Redirect href={targetRoute} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <ActivityIndicator size="large" color={COLORS.fitCoin} />
      <Text style={styles.text}>Preparando o PersonaFit...</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  text: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
});
