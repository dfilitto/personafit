import { fireEvent, render, waitFor } from '@testing-library/react-native';

import TrainTabScreen from '../../app/(tabs)/index';
import { getPersonaById } from '../../data/catalog/personas';
import { getWorkoutsByPersonaId } from '../../data/catalog/workouts';
import * as repositories from '../../data/repositories';

const mockPush = jest.fn();
const mockDb = { mockDb: true };

jest.mock('expo-router', () => {
  const React = require('react');
  return {
    useRouter: () => ({
      push: mockPush,
      replace: jest.fn(),
    }),
    useFocusEffect: (effect) => {
      React.useEffect(() => effect(), [effect]);
    },
  };
});

jest.mock('expo-sqlite', () => ({
  useSQLiteContext: () => mockDb,
}));

jest.mock('../../data/repositories', () => ({
  getUserProfile: jest.fn(),
  getPersonaByIdFromDb: jest.fn(),
  getWorkoutsByPersona: jest.fn(),
}));

describe('TrainTabScreen UI', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    repositories.getUserProfile.mockResolvedValue({
      id: 'user-1',
      displayName: 'Danilo',
      activePersonaId: 'ze_piquenique',
      fitCoinsBalance: 180,
      currentStreak: 4,
      lastWorkoutDate: '2026-12-29',
      levelInfo: {
        level: 2,
        currentLevelXp: 150,
        nextLevelXp: 500,
        progress: 0.3,
      },
    });
    repositories.getPersonaByIdFromDb.mockResolvedValue(
      getPersonaById('ze_piquenique')
    );
    repositories.getWorkoutsByPersona.mockResolvedValue(
      getWorkoutsByPersonaId('ze_piquenique').map((w) => ({
        ...w,
        exerciseCount: w.exercises.length,
      }))
    );
  });

  it('displays athlete stats, active persona, workout cards, and navigates to workout detail', async () => {
    const { getByText } = await render(<TrainTabScreen />);

    await waitFor(() => {
      expect(getByText('Olá, Danilo')).toBeTruthy();
      expect(getByText('Zé Piquenique')).toBeTruthy();
      expect(getByText('Despertar no Parque')).toBeTruthy();
    });

    expect(getByText('180')).toBeTruthy();
    expect(getByText('4')).toBeTruthy();

    await fireEvent.press(getByText('Despertar no Parque'));
    expect(mockPush).toHaveBeenCalledWith('/workout/zp_despertar_parque');

    await fireEvent.press(getByText('Trocar ou destravar persona'));
    expect(mockPush).toHaveBeenCalledWith('/(tabs)/personas');
  });
});
