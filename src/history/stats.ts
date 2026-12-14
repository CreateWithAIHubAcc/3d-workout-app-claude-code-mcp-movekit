import type { WorkoutLog } from '@/storage/types';
import { addWeeks, localDateKey, startOfWeek, weekKey } from '@/utils/dates';

export interface WeekBucket {
  key: string;
  label: string;
  count: number;
  isCurrent: boolean;
}

/**
 * Consecutive Monday–Sunday weeks with at least one workout, ending this week or last
 * week. An unfinished current week doesn't break the streak until it is over.
 */
export function weeklyStreak(logs: readonly WorkoutLog[], now: Date = new Date()): number {
  const weeks = new Set(logs.map((l) => weekKey(new Date(l.finishedAt))));
  let cursor = startOfWeek(now);
  if (!weeks.has(localDateKey(cursor))) cursor = addWeeks(cursor, -1);
  let streak = 0;
  while (weeks.has(localDateKey(cursor))) {
    streak++;
    cursor = addWeeks(cursor, -1);
  }
  return streak;
}

export function weeklyBuckets(logs: readonly WorkoutLog[], weeks = 8, now: Date = new Date()): WeekBucket[] {
  const counts = new Map<string, number>();
  for (const l of logs) {
    const k = weekKey(new Date(l.finishedAt));
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const current = startOfWeek(now);
  const out: WeekBucket[] = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const start = addWeeks(current, -i);
    const key = localDateKey(start);
    out.push({
      key,
      label: start.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }),
      count: counts.get(key) ?? 0,
      isCurrent: i === 0,
    });
  }
  return out;
}

export function historyStats(logs: readonly WorkoutLog[], now: Date = new Date()) {
  const thisWeek = weekKey(now);
  return {
    totalSessions: logs.length,
    streak: weeklyStreak(logs, now),
    thisWeek: logs.filter((l) => weekKey(new Date(l.finishedAt)) === thisWeek).length,
    buckets: weeklyBuckets(logs, 8, now),
  };
}
