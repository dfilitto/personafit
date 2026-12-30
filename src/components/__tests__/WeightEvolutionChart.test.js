import { fireEvent, render } from '@testing-library/react-native';

import { summarizeMeasurements } from '../../domain/measurements';
import { WeightEvolutionChart } from '../WeightEvolutionChart';

describe('WeightEvolutionChart', () => {
  const summary = summarizeMeasurements([
    {
      id: 'm1',
      recordedAt: '2026-12-01T10:00:00.000Z',
      weightKg: 80.0,
      bmi: 25.2,
      waistCm: 88.0,
    },
    {
      id: 'm2',
      recordedAt: '2026-12-20T10:00:00.000Z',
      weightKg: 77.5,
      bmi: 24.4,
      waistCm: 85.5,
    },
  ]);

  it('renders chart title, values, and allows switching metrics via chips', async () => {
    const onSelectMetric = jest.fn();

    const { getByText } = await render(
      <WeightEvolutionChart
        availableMetrics={summary.availableMetrics}
        selectedMetricKey="weightKg"
        onSelectMetric={onSelectMetric}
      />
    );

    expect(getByText('Evolução — Peso (kg)')).toBeTruthy();
    expect(getByText('80,0')).toBeTruthy();
    expect(getByText('77,5')).toBeTruthy();

    await fireEvent.press(getByText('Cintura'));
    expect(onSelectMetric).toHaveBeenCalledWith('waistCm');
  });

  it('displays waist values when waistCm is selected', async () => {
    const { getByText } = await render(
      <WeightEvolutionChart
        availableMetrics={summary.availableMetrics}
        selectedMetricKey="waistCm"
        onSelectMetric={jest.fn()}
      />
    );

    expect(getByText('Evolução — Cintura (cm)')).toBeTruthy();
    expect(getByText('88,0')).toBeTruthy();
    expect(getByText('85,5')).toBeTruthy();
  });
});
