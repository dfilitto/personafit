import { isComebackUser } from './gamification';

export const DIALOGUE_CONTEXTS = {
  WELCOME: 'welcome',
  PRE_WORKOUT: 'preWorkout',
  REST: 'rest',
  COMPLETED: 'completed',
  COMEBACK: 'comeback',
};

export function getPersonaDialogue(
  persona,
  context = DIALOGUE_CONTEXTS.WELCOME,
  seed = 0
) {
  if (!persona || !persona.dialogues) {
    return '';
  }

  const lines =
    persona.dialogues[context] ||
    persona.dialogues[DIALOGUE_CONTEXTS.WELCOME] ||
    [];

  if (lines.length === 0) {
    return '';
  }

  const index = Math.abs(Math.floor(seed)) % lines.length;
  return lines[index];
}

export function getHomeDialogue(
  persona,
  { lastWorkoutDate = null, currentDate = new Date(), seed = 0 } = {}
) {
  const context = isComebackUser({ lastWorkoutDate, currentDate })
    ? DIALOGUE_CONTEXTS.COMEBACK
    : DIALOGUE_CONTEXTS.WELCOME;

  return getPersonaDialogue(persona, context, seed);
}
