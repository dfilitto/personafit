import {
  formatDecimalBr,
  formatSignedDelta,
  summarizeMeasurements,
} from '../measurements';

describe('measurements domain', () => {
  it('returns an empty summary when no measurements exist', () => {
    const empty = summarizeMeasurements([]);
    expect(empty.count).toBe(0);
    expect(empty.latest).toBeNull();
    expect(empty.availableMetrics).toEqual([]);
    expect(empty.circumferenceSummaries).toEqual([]);
  });

  it('computes start/previous deltas across all metrics even when later entries only log weight', () => {
    const entries = [
      {
        id: 'm3',
        recordedAt: '2026-12-30T10:00:00.000Z',
        weightKg: 76.4,
        bmi: 24.1,
        waistCm: null,
        chestCm: null,
        armCm: 36.2,
        hipCm: null,
      },
      {
        id: 'm1',
        recordedAt: '2026-12-01T10:00:00.000Z',
        weightKg: 80.0,
        bmi: 25.2,
        waistCm: 86.5,
        chestCm: 99.0,
        armCm: 35.0,
        hipCm: 98.0,
      },
      {
        id: 'm2',
        recordedAt: '2026-12-15T10:00:00.000Z',
        weightKg: 78.0,
        bmi: 24.6,
        waistCm: 84.0,
        chestCm: 100.5,
        armCm: null,
        hipCm: null,
      },
    ];

    const summary = summarizeMeasurements(entries);
    expect(summary.count).toBe(3);
    expect(summary.first.id).toBe('m1');
    expect(summary.previous.id).toBe('m2');
    expect(summary.latest.id).toBe('m3');
    expect(summary.weightDeltaFromStart).toBe(-3.6);
    expect(summary.weightDeltaFromPrevious).toBe(-1.6);
    expect(summary.waistDeltaFromStart).toBe(-2.5);
    expect(summary.bmiDeltaFromStart).toBe(-1.1);

    // Waist, chest, hip remain preserved from m1/m2 even though m3 only logged weight + arm
    expect(summary.metricsByKey.waistCm.latestValue).toBe(84.0);
    expect(summary.metricsByKey.chestCm.latestValue).toBe(100.5);
    expect(summary.metricsByKey.chestCm.deltaFromStart).toBe(1.5);
    expect(summary.metricsByKey.armCm.latestValue).toBe(36.2);
    expect(summary.metricsByKey.armCm.deltaFromStart).toBe(1.2);
    expect(summary.metricsByKey.hipCm.latestValue).toBe(98.0);
    expect(summary.metricsByKey.hipCm.deltaFromStart).toBeNull();

    expect(summary.circumferenceSummaries.map((m) => m.key)).toEqual([
      'waistCm',
      'chestCm',
      'armCm',
      'hipCm',
    ]);
    expect(summary.metricsByKey.weightKg.chartPoints).toHaveLength(3);
    expect(summary.metricsByKey.waistCm.chartPoints).toHaveLength(2);
  });

  it('formats signed deltas and Brazilian decimals cleanly', () => {
    expect(formatSignedDelta(-2.4, 'kg')).toBe('-2,4 kg');
    expect(formatSignedDelta(1.2, 'kg')).toBe('+1,2 kg');
    expect(formatSignedDelta(0, 'cm')).toBe('0,0 cm');
    expect(formatSignedDelta(-0.8, '')).toBe('-0,8');
    expect(formatSignedDelta(null, 'kg')).toBeNull();
    expect(formatDecimalBr(78.5)).toBe('78,5');
  });
});
