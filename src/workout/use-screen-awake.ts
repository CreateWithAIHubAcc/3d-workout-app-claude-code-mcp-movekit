import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';

const TAG = 'reproom-workout';

/**
 * Keeps the screen on while the workout player is open.
 * Unlike useKeepAwake, it never throws when the platform refuses the lock
 * (browsers can deny a screen wake lock, and releasing an unheld lock throws).
 */
export function useScreenAwake() {
  useEffect(() => {
    let held = false;
    let cancelled = false;
    activateKeepAwakeAsync(TAG)
      .then(() => {
        held = true;
        if (cancelled) release();
      })
      .catch(() => {});

    function release() {
      if (!held) return;
      held = false;
      try {
        deactivateKeepAwake(TAG);
      } catch {
        // already released by the system
      }
    }

    return () => {
      cancelled = true;
      release();
    };
  }, []);
}
