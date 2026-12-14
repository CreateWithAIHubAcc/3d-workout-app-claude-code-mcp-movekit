import type { ActiveSession, PlannedWorkout, WorkoutLog } from '@/storage/types';

import { restEndsAtFrom } from './timer';

export function startSession(workout: PlannedWorkout, now: number): ActiveSession {
  return {
    workout,
    startedAt: new Date(now).toISOString(),
    completedSets: [],
    exerciseIndex: 0,
    setNumber: 1,
    restEndsAt: null,
  };
}

export function isLastSet(session: ActiveSession): boolean {
  const { items } = session.workout;
  return session.exerciseIndex === items.length - 1 && session.setNumber >= items[session.exerciseIndex].sets;
}

/**
 * Records the current set. Returns the next session state, or `null` when that was
 * the final set of the final exercise (the workout is finished).
 */
export function completeSet(session: ActiveSession, now: number): { session: ActiveSession; finished: boolean } {
  const item = session.workout.items[session.exerciseIndex];
  const completedSets = [
    ...session.completedSets,
    { slug: item.slug, setNumber: session.setNumber, completedAt: new Date(now).toISOString() },
  ];
  if (isLastSet(session)) {
    return { session: { ...session, completedSets, restEndsAt: null }, finished: true };
  }
  const moreSets = session.setNumber < item.sets;
  return {
    finished: false,
    session: {
      ...session,
      completedSets,
      exerciseIndex: moreSets ? session.exerciseIndex : session.exerciseIndex + 1,
      setNumber: moreSets ? session.setNumber + 1 : 1,
      restEndsAt: restEndsAtFrom(now, item.restSeconds),
    },
  };
}

/** Skips the rest of the current exercise. Returns finished: true if it was the last one. */
export function skipExercise(session: ActiveSession): { session: ActiveSession; finished: boolean } {
  if (session.exerciseIndex >= session.workout.items.length - 1) return { session, finished: true };
  return {
    finished: false,
    session: { ...session, exerciseIndex: session.exerciseIndex + 1, setNumber: 1, restEndsAt: null },
  };
}

export function toLog(session: ActiveSession, now: number, endedEarly: boolean): WorkoutLog {
  return {
    id: `${session.workout.id}-${Date.parse(session.startedAt)}`,
    workout: session.workout,
    startedAt: session.startedAt,
    finishedAt: new Date(now).toISOString(),
    durationSeconds: Math.max(0, Math.round((now - Date.parse(session.startedAt)) / 1000)),
    completedSets: session.completedSets,
    endedEarly,
  };
}

export function totalSets(workout: PlannedWorkout): number {
  return workout.items.reduce((n, i) => n + i.sets, 0);
}
