import { render } from '@testing-library/react-native';

import { XpProgressBar } from '../XpProgressBar';

describe('XpProgressBar', () => {
  it('renders current level and XP ratio text', async () => {
    const { getByText } = await render(
      <XpProgressBar
        levelInfo={{
          level: 3,
          currentLevelXp: 250,
          nextLevelXp: 500,
          progress: 0.5,
        }}
      />
    );

    expect(getByText('Nível 3')).toBeTruthy();
    expect(getByText('250 / 500 XP')).toBeTruthy();
  });

  it('renders nothing when levelInfo is missing', async () => {
    const { toJSON } = await render(<XpProgressBar levelInfo={null} />);
    expect(toJSON()).toBeNull();
  });
});
