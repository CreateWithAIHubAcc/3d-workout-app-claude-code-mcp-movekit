import { makeLog } from '@/test-utils/fixtures';

import { historyStats, weeklyBuckets, weeklyStreak } from './stats';

// Wednesday 16 Dec 2026, noon local time.
const now = new Date(2026, 11, 16, 12);
const day = (y: number, m: number, d: number) => new Date(y, m, d, 18);

describe('weeklyStreak', () => {
  it('is 0 with no workouts', () => {
    expect(weeklyStreak([], now)).toBe(0);
  });

  it('counts this week and last week as 2', () => {
    expect(weeklyStreak([makeLog(day(2026, 11, 15)), makeLog(day(2026, 11, 9))], now)).toBe(2);
  });

  it('keeps last week alive when this week has no workout yet', () => {
    expect(weeklyStreak([makeLog(day(2026, 11, 13)), makeLog(day(2026, 11, 2))], now)).toBe(2);
  });

  it('resets after a gap week', () => {
    expect(weeklyStreak([makeLog(day(2026, 11, 15)), makeLog(day(2026, 10, 25))], now)).toBe(1);
  });

  it('crosses a year boundary', () => {
    const jan = new Date(2027, 0, 6, 12); // Wednesday
    const logs = [makeLog(day(2027, 0, 5)), makeLog(day(2026, 11, 30)), makeLog(day(2026, 11, 22))];
    expect(weeklyStreak(logs, jan)).toBe(3);
  });

  it('treats Sunday as the end of the week (Monday start)', () => {
    // Sun 13 Dec belongs to the week of Mon 7 Dec, not this week.
    expect(historyStats([makeLog(day(2026, 11, 13))], now).thisWeek).toBe(0);
    expect(historyStats([makeLog(day(2026, 11, 14))], now).thisWeek).toBe(1);
  });
});

describe('weeklyBuckets', () => {
  it('returns 8 weeks ending with the current one', () => {
    const buckets = weeklyBuckets([makeLog(day(2026, 11, 14)), makeLog(day(2026, 11, 15)), makeLog(day(2026, 10, 30))], 8, now);
    expect(buckets).toHaveLength(8);
    expect(buckets[7]).toMatchObject({ key: '2026-12-14', count: 2, isCurrent: true });
    expect(buckets[5]).toMatchObject({ key: '2026-11-30', count: 1, isCurrent: false });
    expect(buckets.filter((b) => b.isCurrent)).toHaveLength(1);
  });
});

describe('historyStats', () => {
  it('totals every session, including partial ones', () => {
    const partial = { ...makeLog(day(2026, 11, 15)), endedEarly: true };
    expect(historyStats([partial, makeLog(day(2026, 11, 10))], now).totalSessions).toBe(2);
  });
});
