/** Clock-based rest timer: survives the phone locking or the app going to the background. */
export function restEndsAtFrom(now: number, restSeconds: number): string {
  return new Date(now + restSeconds * 1000).toISOString();
}

/** Whole seconds left, never negative. */
export function secondsLeft(restEndsAt: string | null, now: number): number {
  if (!restEndsAt) return 0;
  return Math.max(0, Math.ceil((Date.parse(restEndsAt) - now) / 1000));
}

export function addSeconds(restEndsAt: string, seconds: number, now: number): string {
  const base = Math.max(Date.parse(restEndsAt), now);
  return new Date(base + seconds * 1000).toISOString();
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}
