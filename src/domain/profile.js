export const FITNESS_GOALS = [
  {
    id: 'sedentarismo',
    label: 'Sair do sedentarismo',
    icon: 'walk',
  },
  {
    id: 'emagrecimento',
    label: 'Emagrecimento',
    icon: 'fire',
  },
  {
    id: 'condicionamento',
    label: 'Condicionamento',
    icon: 'run-fast',
  },
  {
    id: 'hipertrofia',
    label: 'Ganho de massa',
    icon: 'arm-flex',
  },
  {
    id: 'saude',
    label: 'Saúde & Rotina',
    icon: 'heart-pulse',
  },
];

export const EXPERIENCE_LEVELS = [
  {
    id: 'iniciante',
    label: 'Iniciante',
    description: 'Começando agora ou voltando após uma pausa',
  },
  {
    id: 'intermediario',
    label: 'Intermediário',
    description: 'Já treina com certa regularidade',
  },
  {
    id: 'avancado',
    label: 'Avançado',
    description: 'Treinos intensos e boa familiaridade técnica',
  },
];

export const WEEKLY_GOAL_OPTIONS = [2, 3, 4, 5, 6, 7];

export function getFitnessGoalById(goalId) {
  return (
    FITNESS_GOALS.find((goal) => goal.id === goalId) ||
    FITNESS_GOALS[FITNESS_GOALS.length - 1]
  );
}

export function getExperienceLevelById(levelId) {
  return (
    EXPERIENCE_LEVELS.find((level) => level.id === levelId) ||
    EXPERIENCE_LEVELS[0]
  );
}

export function calculateBmi(weightKg, heightCm) {
  const weight = Number(weightKg);
  const height = Number(heightCm);

  if (!Number.isFinite(weight) || !Number.isFinite(height)) {
    return null;
  }
  if (weight < 20 || weight > 350 || height < 100 || height > 250) {
    return null;
  }

  const heightMeters = height / 100;
  const rawBmi = weight / (heightMeters * heightMeters);
  const value = Math.round(rawBmi * 10) / 10;

  let category = 'Peso adequado';
  let tone = 'success';

  if (value < 18.5) {
    category = 'Abaixo do peso';
    tone = 'info';
  } else if (value < 25) {
    category = 'Peso adequado';
    tone = 'success';
  } else if (value < 30) {
    category = 'Sobrepeso';
    tone = 'warning';
  } else {
    category = 'Obesidade';
    tone = 'warning';
  }

  return {
    value,
    formatted: value.toFixed(1).replace('.', ','),
    category,
    tone,
  };
}

export function getStartOfWeekIso(referenceDate = new Date()) {
  const date =
    referenceDate instanceof Date ? new Date(referenceDate) : new Date(referenceDate);

  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString();
  }

  const utcDay = date.getUTCDay(); // 0 = Sunday, 1 = Monday, ...
  const diffToMonday = utcDay === 0 ? 6 : utcDay - 1;

  const mondayUtc = new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate() - diffToMonday,
      0,
      0,
      0,
      0
    )
  );

  return mondayUtc.toISOString();
}
