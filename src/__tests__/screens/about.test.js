import { render } from '@testing-library/react-native';

import AboutScreen from '../../app/about';

jest.mock('expo-constants', () => ({
  expoConfig: {
    version: '1.0.0',
  },
}));

describe('AboutScreen UI', () => {
  it('displays app version, local-first privacy notice, and health disclaimer', async () => {
    const { getByText } = await render(<AboutScreen />);

    expect(getByText('PersonaFit')).toBeTruthy();
    expect(getByText('Versão 1.0.0')).toBeTruthy();
    expect(getByText('Privacidade Local-First')).toBeTruthy();
    expect(getByText('Aviso de Saúde e Segurança')).toBeTruthy();
    expect(getByText('Ler Política de Privacidade completa')).toBeTruthy();
  });
});
