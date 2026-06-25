// Persistence for "has this user already seen a given tour".
// Completing, skipping, or cancelling a tour all flip the same flag, so a
// returning user is never shown the same onboarding twice.

import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = '@greenpulse/onboarding/';

const keyFor = (tourId: string) => `${PREFIX}${tourId}`;

/** True once the tour has been finished, skipped, or cancelled. */
export async function hasSeenTour(tourId: string): Promise<boolean> {
  try {
    const v = await AsyncStorage.getItem(keyFor(tourId));
    return v === 'done';
  } catch {
    // If storage is unavailable, fail "seen" so we don't nag on every launch.
    return true;
  }
}

/** Mark a tour as seen so it never auto-shows again. */
export async function markTourSeen(tourId: string): Promise<void> {
  try {
    await AsyncStorage.setItem(keyFor(tourId), 'done');
  } catch {
    /* best-effort */
  }
}

/** Clear the "seen" flag (used by replayTour / a manual "Replay tutorial"). */
export async function resetTour(tourId: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(keyFor(tourId));
  } catch {
    /* best-effort */
  }
}
