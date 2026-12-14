import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

let player: AudioPlayer | null = null;
let modeSet = false;

/** A firm tap under the thumb when a set is logged. */
export function setDoneHaptic() {
  if (Platform.OS === 'web') return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
}

/** A success buzz when the whole workout is finished. */
export function workoutDoneHaptic() {
  if (Platform.OS === 'web') return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}

/** Short vibration and beep when rest ends. Mixes with the user's music instead of stopping it. */
export async function playRestDoneCue() {
  if (Platform.OS !== 'web') {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }
  try {
    if (!modeSet) {
      modeSet = true;
      await setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' });
    }
    player ??= createAudioPlayer(require('@/assets/sounds/rest-done.wav'));
    player.volume = 0.6;
    await player.seekTo(0);
    player.play();
  } catch {
    // A missing cue must never break the workout.
  }
}
