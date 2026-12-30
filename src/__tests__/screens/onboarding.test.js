import { fireEvent, render, waitFor } from '@testing-library/react-native';

import OnboardingScreen from '../../app/onboarding';
import { PERSONAS } from '../../data/catalog/personas';
import * as repositories from '../../data/repositories';

const mockReplace = jest.fn();
const mockDb = { mockDb: true };

jest.mock('expo-router', () => ({
  useRouter: () => ({
    replace: mockReplace,
    push: jest.fn(),
    back: jest.fn(),
  }),
}));

jest.mock('expo-sqlite', () => ({
  useSQLiteContext: () => mockDb,
}));

jest.mock('../../data/repositories', () => ({
  getUserProfile: jest.fn(),
  getPersonasWithStatus: jest.fn(),
  completeOnboarding: jest.fn(),
}));

describe('OnboardingScreen UI flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    repositories.getUserProfile.mockResolvedValue({
      id: 'user-1',
      displayName: 'Atleta',
      activePersonaId: 'ze_piquenique',
      fitnessGoal: 'saude',
      weeklyGoalDays: 3,
      onboardingCompleted: false,
    });
    repositories.getPersonasWithStatus.mockResolvedValue(
      PERSONAS.map((p) => ({
        ...p,
        isUnlocked: p.id === 'ze_piquenique',
        workoutCount: p.comingSoon ? 0 : 3,
      }))
    );
    repositories.completeOnboarding.mockResolvedValue({});
  });

  it('walks through all 3 steps, saves profile choices, and navigates to tabs', async () => {
    const { getAllByText, getByText, getByPlaceholderText } = await render(
      <OnboardingScreen />
    );

    // Step 1: Welcome
    await waitFor(() => {
      expect(getByText('Bem-vindo ao PersonaFit')).toBeTruthy();
    });
    await fireEvent.press(getByText('Começar'));

    // Step 2: Profile name, goal, and weekly target
    expect(getByText('Como podemos chamar você?')).toBeTruthy();
    await fireEvent.changeText(
      getByPlaceholderText('Ex.: Danilo, Guerreiro, Atleta...'),
      'Danilo'
    );
    await fireEvent.press(getByText('Ganho de massa'));
    await fireEvent.press(getByText('5x'));
    await fireEvent.press(getByText('Continuar'));

    // Step 3: Persona showcase & finish
    expect(getByText('Conheça o Elenco')).toBeTruthy();
    expect(getAllByText('Zé Piquenique').length).toBeGreaterThanOrEqual(1);

    await fireEvent.press(getByText('Ir para os Treinos'));

    await waitFor(() => {
      expect(repositories.completeOnboarding).toHaveBeenCalledWith(
        mockDb,
        expect.objectContaining({
          userId: 'user-1',
          displayName: 'Danilo',
          activePersonaId: 'ze_piquenique',
          fitnessGoal: 'hipertrofia',
          weeklyGoalDays: 5,
        })
      );
      expect(mockReplace).toHaveBeenCalledWith('/(tabs)');
    });
  });
});
