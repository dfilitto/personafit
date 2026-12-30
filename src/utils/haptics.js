import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

async function safeHaptic(fn) {
  if (Platform.OS === 'web') {
    return;
  }
  try {
    await fn();
  } catch {
    // Gracefully ignore on devices/emulators without haptics support
  }
}

export function triggerSelectionHaptic() {
  return safeHaptic(() => Haptics.selectionAsync());
}

export function triggerSetCompleteHaptic() {
  return safeHaptic(() =>
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
  );
}

export function triggerRestFinishedHaptic() {
  return safeHaptic(() =>
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
  );
}

export function triggerWorkoutCompleteHaptic() {
  return safeHaptic(() =>
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
  );
}
