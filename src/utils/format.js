export const DIFFICULTY_LABELS = {
  leve: 'Leve',
  moderado: 'Moderado',
  intenso: 'Intenso',
};

export function formatTimer(totalSeconds = 0) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatPrescription(item) {
  if (!item) {
    return '';
  }
  if (item.reps) {
    return `${item.sets}×${item.reps} reps`;
  }
  if (item.durationSeconds >= 60 && item.durationSeconds % 60 === 0) {
    const minutes = item.durationSeconds / 60;
    return item.sets === 1 ? `${minutes} min` : `${item.sets}×${minutes} min`;
  }
  return `${item.sets}×${item.durationSeconds}s`;
}

export function formatSingleSetTarget(item) {
  if (!item) {
    return '';
  }
  if (item.reps) {
    return `${item.reps} repetições`;
  }
  if (item.durationSeconds >= 60 && item.durationSeconds % 60 === 0) {
    const minutes = item.durationSeconds / 60;
    return `${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`;
  }
  return `${item.durationSeconds} segundos`;
}

export function formatShortDate(isoString) {
  if (!isoString) {
    return '';
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}/${month} às ${hours}:${minutes}`;
}
