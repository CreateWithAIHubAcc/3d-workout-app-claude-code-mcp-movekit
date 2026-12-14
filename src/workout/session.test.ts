import type { PlannedWorkout } from '@/storage/types';

import { completeSet, skipExercise, startSession, toLog } from './session';
import { addSeconds, formatClock, secondsLeft } from './timer';

const workout: PlannedWorkout = {
  id: 'w',
  date: '2026-12-15',
  title: 'Full Body · 20 min',
  seed: 1,
  profileStamp: '',
  estimatedMinutes: 20,
  items: [
    { slug: 'a', name: 'A', sets: 2, reps: '10', restSeconds: 90 },
    { slug: 'b', name: 'B', sets: 1, reps: '12', restSeconds: 60 },
  ],
};

const T0 = Date.parse('2026-12-15T10:00:00Z');

describe('timer', () => {
  it('is clock based, so time passes while the app is in the background', () => {
    const endsAt = new Date(T0 + 90_000).toISOString();
    expect(secondsLeft(endsAt, T0)).toBe(90);
    expect(secondsLeft(endsAt, T0 + 30_000)).toBe(60); // 30 s locked
    expect(secondsLeft(endsAt, T0 + 120_000)).toBe(0); // never negative
  });

  it('+15 s extends from now when rest already ran out', () => {
    const endsAt = new Date(T0).toISOString();
    expect(secondsLeft(addSeconds(endsAt, 15, T0 + 5_000), T0 + 5_000)).toBe(15);
  });

  it('formats as m:ss', () => {
    expect(formatClock(150)).toBe('2:30');
    expect(formatClock(5)).toBe('0:05');
  });
});

describe('session', () => {
  it('walks sets, starts rest automatically and finishes on the last set', () => {
    let s = startSession(workout, T0);
    let r = completeSet(s, T0 + 30_000);
    expect(r.finished).toBe(false);
    expect(r.session).toMatchObject({ exerciseIndex: 0, setNumber: 2 });
    expect(secondsLeft(r.session.restEndsAt, T0 + 30_000)).toBe(90);

    r = completeSet({ ...r.session, restEndsAt: null }, T0 + 200_000);
    expect(r.session).toMatchObject({ exerciseIndex: 1, setNumber: 1 });
    expect(secondsLeft(r.session.restEndsAt, T0 + 200_000)).toBe(90); // rest of the exercise just done

    r = completeSet({ ...r.session, restEndsAt: null }, T0 + 400_000);
    expect(r.finished).toBe(true);
    expect(r.session.completedSets).toHaveLength(3);

    const log = toLog(r.session, T0 + 400_000, false);
    expect(log.durationSeconds).toBe(400);
    expect(log.endedEarly).toBe(false);
  });

  it('skipping the last exercise finishes the workout', () => {
    const s = startSession(workout, T0);
    const r1 = skipExercise(s);
    expect(r1).toMatchObject({ finished: false, session: { exerciseIndex: 1, setNumber: 1 } });
    expect(skipExercise(r1.session).finished).toBe(true);
  });
});
