import type { Exercise } from '@/catalog/types';
import type { Experience, Goal } from '@/storage/types';

interface GoalTargets {
  sets: Record<Experience, number>;
  maxSets: number;
  reps: Record<Experience, number>;
  restSeconds: number;
}

/** SPEC 5.3 step 5: goal sets the range, experience picks the low or high end. */
export const GOAL_TARGETS: Record<Goal, GoalTargets> = {
  build_muscle: {
    sets: { beginner: 3, intermediate: 3, advanced: 4 },
    maxSets: 4,
    reps: { beginner: 12, intermediate: 10, advanced: 8 },
    restSeconds: 90,
  },
  get_stronger: {
    sets: { beginner: 4, intermediate: 4, advanced: 5 },
    maxSets: 5,
    reps: { beginner: 6, intermediate: 5, advanced: 4 },
    restSeconds: 150,
  },
  general_fitness: {
    sets: { beginner: 2, intermediate: 3, advanced: 3 },
    maxSets: 3,
    reps: { beginner: 15, intermediate: 12, advanced: 12 },
    restSeconds: 60,
  },
};

const ONE_SIDED = /\b(single|one)[- ]?(leg|legged|arm|armed)\b|\bunilateral\b|\balternating\b|\bsplit squat\b|\blunges?\b/i;

export function isOneSided(exercise: Pick<Exercise, 'name'>): boolean {
  return ONE_SIDED.test(exercise.name);
}

export function isAccessory(exercise: Pick<Exercise, 'movementPattern'>): boolean {
  return exercise.movementPattern.length > 0 && exercise.movementPattern.every((p) => p === 'Isolation' || p === 'Core');
}

export function targetsFor(exercise: Exercise, goal: Goal, experience: Experience) {
  const t = GOAL_TARGETS[goal];
  const reps = t.reps[experience];
  const restSeconds = isAccessory(exercise) ? Math.max(45, t.restSeconds - 30) : t.restSeconds;
  return {
    sets: t.sets[experience],
    reps: isOneSided(exercise) ? `${reps} per side` : String(reps),
    restSeconds,
  };
}

/** "12" → "12 reps", "10 per side" → "10 reps per side". */
export function repsLabel(reps: string): string {
  return reps.replace(/^(\d+)( per side)?$/, '$1 reps$2');
}

const WORK_SECONDS_PER_SET = 45;
const SETUP_SECONDS_PER_EXERCISE = 60;

/** SPEC 5.3 step 6: (sets × 45 s work) + rest + 60 s setup per exercise. */
export function estimateSeconds(items: readonly { sets: number; restSeconds: number }[]): number {
  return items.reduce(
    (total, item) => total + item.sets * WORK_SECONDS_PER_SET + item.sets * item.restSeconds + SETUP_SECONDS_PER_EXERCISE,
    0,
  );
}
