import { fireEvent, render, waitFor } from '@testing-library/react-native';

import WorkoutSummaryScreen from '../../app/workout/summary';
import { getPersonaById } from '../../data/catalog/personas';
import * as repositories from '../../data/repositories';

const mockReplace = jest.fn();
const mockDb = { mockDb: true };
const mockPayload = JSON.stringify({
  sessionId: 'sess-1',
  workoutId: 'zp_despertar_parque',
  workoutTitle: 'Despertar no Parque',
  personaId: 'ze_piquenique',
  durationSeconds: 720,
  rewards: {
    fitCoins: 80,
    xp: 160,
    bonusesApplied: ['first_persona_workout'],
  },
  newlyUnlockedAchievements: [
    {
      id: 'first_workout',
      title: 'Primeiro Passo',
      icon: 'shoe-sneaker',
      accentColor: '#22C55E',
      rewardFitCoins: 25,
      rewardXp: 50,
    },
  ],
  achievementRewards: {
    fitCoins: 25,
    xp: 50,
  },
  streak: 1,
  bestStreak: 1,
  newBalance: 105,
  newTotalXp: 210,
  levelInfo: {
    level: 1,
    currentLevelXp: 210,
    nextLevelXp: 500,
    progress: 0.42,
  },
});

jest.mock('expo-router', () => ({
  useRouter: () => ({
    replace: mockReplace,
  }),
  useLocalSearchParams: () => ({
    payload: mockPayload,
  }),
}));

jest.mock('expo-sqlite', () => ({
  useSQLiteContext: () => mockDb,
}));

jest.mock('../../data/repositories', () => ({
  getPersonaByIdFromDb: jest.fn(),
}));

describe('WorkoutSummaryScreen UI', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    repositories.getPersonaByIdFromDb.mockResolvedValue(
      getPersonaById('ze_piquenique')
    );
  });

  it('displays total FitCoins, XP, bonuses, unlocked achievements, and navigates back', async () => {
    const { getByText } = await render(<WorkoutSummaryScreen />);

    await waitFor(() => {
      expect(getByText('Despertar no Parque')).toBeTruthy();
      expect(getByText('Zé Piquenique')).toBeTruthy();
    });

    // 80 workout + 25 achievement = 105 FitCoins; 160 + 50 = 210 XP
    expect(getByText('+105')).toBeTruthy();
    expect(getByText('+210')).toBeTruthy();
    expect(getByText('Primeiro Passo')).toBeTruthy();
    expect(getByText('Novo saldo: 105 FitCoins')).toBeTruthy();

    await fireEvent.press(getByText('Ver Conquistas'));
    expect(mockReplace).toHaveBeenCalledWith('/(tabs)/achievements');

    await fireEvent.press(getByText('Voltar aos Treinos'));
    expect(mockReplace).toHaveBeenCalledWith('/(tabs)');
  });
});
