export const MEASUREMENT_METRICS = [
  { key: 'weightKg', label: 'Peso', shortLabel: 'Peso', unit: 'kg', color: '#38BDF8' },
  { key: 'bmi', label: 'IMC', shortLabel: 'IMC', unit: '', color: '#A855F7' },
  { key: 'waistCm', label: 'Cintura', shortLabel: 'Cintura', unit: 'cm', color: '#22C55E' },
  { key: 'chestCm', label: 'Peitoral', shortLabel: 'Peitoral', unit: 'cm', color: '#F97316' },
  { key: 'armCm', label: 'Braço', shortLabel: 'Braço', unit: 'cm', color: '#EC4899' },
  { key: 'hipCm', label: 'Quadril', shortLabel: 'Quadril', unit: 'cm', color: '#FACC15' },
];

export const CIRCUMFERENCE_METRICS = MEASUREMENT_METRICS.filter((metric) =>
  ['waistCm', 'chestCm', 'armCm', 'hipCm'].includes(metric.key)
);

function roundOneDecimal(value) {
  return Math.round(value * 10) / 10;
}

export function formatSignedDelta(delta, unit = 'kg') {
  if (delta === null || delta === undefined || !Number.isFinite(delta)) {
    return null;
  }
  const rounded = roundOneDecimal(delta);
  const suffix = unit ? ` ${unit}` : '';
  if (rounded === 0) {
    return `0,0${suffix}`;
  }
  const sign = rounded > 0 ? '+' : '-';
  return `${sign}${Math.abs(rounded).toFixed(1).replace('.', ',')}${suffix}`;
}

export function formatDecimalBr(value) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return '';
  }
  return Number(value).toFixed(1).replace('.', ',');
}

function buildMetricSummary(chronological, metric) {
  const validEntries = chronological.filter(
    (entry) =>
      entry[metric.key] !== null &&
      entry[metric.key] !== undefined &&
      Number.isFinite(Number(entry[metric.key]))
  );

  if (validEntries.length === 0) {
    return {
      ...metric,
      count: 0,
      latestValue: null,
      latestRecordedAt: null,
      firstValue: null,
      previousValue: null,
      deltaFromStart: null,
      deltaFromPrevious: null,
      chartPoints: [],
    };
  }

  const firstEntry = validEntries[0];
  const latestEntry = validEntries[validEntries.length - 1];
  const previousEntry =
    validEntries.length >= 2 ? validEntries[validEntries.length - 2] : null;

  const firstValue = Number(firstEntry[metric.key]);
  const latestValue = Number(latestEntry[metric.key]);
  const previousValue = previousEntry ? Number(previousEntry[metric.key]) : null;

  const deltaFromStart =
    validEntries.length >= 2 ? roundOneDecimal(latestValue - firstValue) : null;
  const deltaFromPrevious =
    previousValue !== null ? roundOneDecimal(latestValue - previousValue) : null;

  const slice = validEntries.slice(-8);
  const values = slice.map((entry) => Number(entry[metric.key]));
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const span = maxVal - minVal;

  const chartPoints = slice.map((entry) => {
    const val = Number(entry[metric.key]);
    const normalized =
      span < 0.2 ? 0.65 : 0.25 + ((val - minVal) / span) * 0.75;
    return {
      id: `${entry.id}_${metric.key}`,
      recordedAt: entry.recordedAt,
      value: val,
      weightKg: entry.weightKg,
      heightRatio: Math.max(0.22, Math.min(1, normalized)),
    };
  });

  return {
    ...metric,
    count: validEntries.length,
    latestValue,
    latestRecordedAt: latestEntry.recordedAt,
    firstValue,
    previousValue,
    deltaFromStart,
    deltaFromPrevious,
    chartPoints,
  };
}

/**
 * Computes comprehensive progress across all body metrics (weight, BMI, waist,
 * chest, arm, hip), preserving the latest known value for every metric even
 * when newer entries only log weight.
 */
export function summarizeMeasurements(measurements = []) {
  const emptyMetricsByKey = Object.fromEntries(
    MEASUREMENT_METRICS.map((metric) => [
      metric.key,
      buildMetricSummary([], metric),
    ])
  );

  if (!Array.isArray(measurements) || measurements.length === 0) {
    return {
      count: 0,
      latest: null,
      first: null,
      previous: null,
      weightDeltaFromStart: null,
      weightDeltaFromPrevious: null,
      waistDeltaFromStart: null,
      bmiDeltaFromStart: null,
      chartPoints: [],
      metricsByKey: emptyMetricsByKey,
      availableMetrics: [],
      circumferenceSummaries: [],
    };
  }

  const chronological = [...measurements].sort((a, b) =>
    String(a.recordedAt).localeCompare(String(b.recordedAt))
  );

  const first = chronological[0];
  const latest = chronological[chronological.length - 1];
  const previous =
    chronological.length >= 2
      ? chronological[chronological.length - 2]
      : null;

  const metricsByKey = {};
  MEASUREMENT_METRICS.forEach((metric) => {
    metricsByKey[metric.key] = buildMetricSummary(chronological, metric);
  });

  const availableMetrics = MEASUREMENT_METRICS.map(
    (metric) => metricsByKey[metric.key]
  ).filter((summary) => summary.count > 0);

  const circumferenceSummaries = CIRCUMFERENCE_METRICS.map(
    (metric) => metricsByKey[metric.key]
  ).filter((summary) => summary.count > 0);

  return {
    count: chronological.length,
    latest,
    first,
    previous,
    weightDeltaFromStart: metricsByKey.weightKg.deltaFromStart,
    weightDeltaFromPrevious: metricsByKey.weightKg.deltaFromPrevious,
    waistDeltaFromStart: metricsByKey.waistCm.deltaFromStart,
    bmiDeltaFromStart: metricsByKey.bmi.deltaFromStart,
    chartPoints: metricsByKey.weightKg.chartPoints,
    metricsByKey,
    availableMetrics,
    circumferenceSummaries,
  };
}
