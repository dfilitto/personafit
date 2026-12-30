import { render } from '@testing-library/react-native';

import { ExerciseMediaCard } from '../ExerciseMediaCard';

describe('ExerciseMediaCard', () => {
  const sampleExercise = {
    id: 'agachamento_livre',
    name: 'Agachamento Livre',
    muscleGroup: 'Pernas & Glúteos',
    equipment: 'Peso corporal',
    media: {
      imageSource: 123,
      placeholderIcon: 'human-handsdown',
    },
  };

  it('renders full visual stage with image, muscle group, and equipment badges', async () => {
    const { getByTestId, getByText } = await render(
      <ExerciseMediaCard exercise={sampleExercise} accentColor="#22C55E" />
    );

    expect(getByTestId('expo-image')).toBeTruthy();
    expect(getByText('Pernas & Glúteos')).toBeTruthy();
    expect(getByText('Peso corporal')).toBeTruthy();
  });

  it('renders compact thumbnail mode without text badges', async () => {
    const { getByTestId, queryByText } = await render(
      <ExerciseMediaCard
        exercise={sampleExercise}
        accentColor="#22C55E"
        compact
      />
    );

    expect(getByTestId('expo-image')).toBeTruthy();
    expect(queryByText('Pernas & Glúteos')).toBeNull();
  });

  it('falls back cleanly when imageSource is missing', async () => {
    const { queryByTestId, getByText } = await render(
      <ExerciseMediaCard
        exercise={{
          ...sampleExercise,
          media: { imageSource: null, placeholderIcon: 'dumbbell' },
        }}
      />
    );

    expect(queryByTestId('expo-image')).toBeNull();
    expect(getByText('Pernas & Glúteos')).toBeTruthy();
  });

  it('renders expo-video VideoView when videoSource is configured', async () => {
    const { getByTestId, getByText } = await render(
      <ExerciseMediaCard
        exercise={{
          ...sampleExercise,
          media: {
            imageSource: 123,
            videoSource: 'https://cdn.personafit.app/agachamento.mp4',
            placeholderIcon: 'human-handsdown',
          },
        }}
      />
    );

    expect(getByTestId('expo-video-view')).toBeTruthy();
    expect(getByText('Vídeo em loop')).toBeTruthy();
  });
});
