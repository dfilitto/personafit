import { fireEvent, render } from '@testing-library/react-native';

import { ExerciseStepGuide } from '../ExerciseStepGuide';

describe('ExerciseStepGuide', () => {
  const sampleExercise = {
    id: 'agachamento_livre',
    name: 'Agachamento Livre',
    instructions: [
      'Afaste os pés na largura dos ombros.',
      'Empurre o quadril para trás mantendo o peito aberto.',
      'Mantenha os joelhos alinhados com a ponta dos pés.',
      'Suba pressionando os calcanhares no chão.',
    ],
    media: {
      guideStripSource: 999,
      stepImages: [],
      youtube: {
        videoId: 'Z3gOVgrjfpQ',
        watchUrl: 'https://www.youtube.com/watch?v=Z3gOVgrjfpQ',
        embedUrl: 'https://www.youtube-nocookie.com/embed/Z3gOVgrjfpQ?rel=0',
        thumbnailUrl: 'https://img.youtube.com/vi/Z3gOVgrjfpQ/hqdefault.jpg',
        isExampleVideo: true,
      },
    },
  };

  it('auto-plays animation on mount, toggles pause/play, and lists any number of instructions cleanly', async () => {
    const { getByTestId, getByText } = await render(
      <ExerciseStepGuide exercise={sampleExercise} accentColor="#22C55E" />
    );

    expect(getByTestId('guide-strip-image')).toBeTruthy();
    expect(getByText('Pausar')).toBeTruthy();

    await fireEvent.press(getByText('Pausar'));
    expect(getByText('Animar')).toBeTruthy();

    // Renders 4+ instructions without horizontal tab overflow
    expect(getByText('Como executar')).toBeTruthy();
    expect(
      getByText('Mantenha os joelhos alinhados com a ponta dos pés.')
    ).toBeTruthy();
    expect(getByText('4')).toBeTruthy();
  });

  it('renders YouTube preview thumbnail and opens inline WebView player on tap', async () => {
    const { getByTestId, getByText } = await render(
      <ExerciseStepGuide exercise={sampleExercise} accentColor="#22C55E" />
    );

    expect(getByText('Vídeo Ensinando o Exercício')).toBeTruthy();
    expect(getByTestId('youtube-thumbnail')).toBeTruthy();

    await fireEvent.press(getByText('Toque para assistir aqui'));
    expect(getByTestId('youtube-webview')).toBeTruthy();

    await fireEvent.press(getByText('Fechar vídeo'));
    expect(getByTestId('youtube-thumbnail')).toBeTruthy();
  });
});
