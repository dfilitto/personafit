import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DatabaseProvider } from '../data/database';
import { COLORS } from '../theme/colors';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <DatabaseProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: COLORS.background },
            headerTintColor: COLORS.textPrimary,
            headerShadowVisible: false,
            contentStyle: { backgroundColor: COLORS.background },
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen
            name="onboarding"
            options={{ headerShown: false, gestureEnabled: false }}
          />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="measurements"
            options={{
              title: 'Evolução Corporal',
              headerBackTitle: 'Perfil',
            }}
          />
          <Stack.Screen
            name="about"
            options={{
              title: 'Sobre & Privacidade',
              headerBackTitle: 'Perfil',
            }}
          />
          <Stack.Screen
            name="workout/[id]"
            options={{
              title: 'Detalhes do Treino',
              headerBackTitle: 'Voltar',
            }}
          />
          <Stack.Screen
            name="workout/player/[id]"
            options={{
              headerShown: false,
              gestureEnabled: false,
            }}
          />
          <Stack.Screen
            name="workout/summary"
            options={{
              headerShown: false,
              gestureEnabled: false,
            }}
          />
        </Stack>
      </DatabaseProvider>
    </SafeAreaProvider>
  );
}
