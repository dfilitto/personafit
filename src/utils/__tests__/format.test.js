import {
  formatPrescription,
  formatSingleSetTarget,
  formatTimer,
} from '../format';

describe('format utils', () => {
  it('formats timers in MM:SS', () => {
    expect(formatTimer(0)).toBe('00:00');
    expect(formatTimer(65)).toBe('01:05');
    expect(formatTimer(600)).toBe('10:00');
    expect(formatTimer(-10)).toBe('00:00');
  });

  it('formats reps and timed prescriptions', () => {
    expect(formatPrescription({ sets: 3, reps: 12 })).toBe('3×12 reps');
    expect(formatPrescription({ sets: 2, durationSeconds: 30 })).toBe('2×30s');
    expect(formatPrescription({ sets: 1, durationSeconds: 600 })).toBe('10 min');
    expect(formatPrescription({ sets: 4, durationSeconds: 60 })).toBe('4×1 min');
  });

  it('formats single set targets cleanly', () => {
    expect(formatSingleSetTarget({ reps: 15 })).toBe('15 repetições');
    expect(formatSingleSetTarget({ durationSeconds: 45 })).toBe('45 segundos');
    expect(formatSingleSetTarget({ durationSeconds: 60 })).toBe('1 minuto');
    expect(formatSingleSetTarget({ durationSeconds: 900 })).toBe('15 minutos');
  });
});
