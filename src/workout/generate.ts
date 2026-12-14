import { canDo } from '@/catalog/equipment';
import type { Difficulty, Exercise } from '@/catalog/types';
import type { PlannedExercise, PlannedWorkout, Profile } from '@/storage/types';

import { estimateSeconds, GOAL_TARGETS, targetsFor } from './targets';

export const EXERCISES_FOR_LENGTH: Record<number, number> = { 10: 3, 20: 4, 30: 5, 45: 6, 60: 7 };

/** Sessions this short run as a circuit: 2 sets, short rests, so 3 exercises fit. */
const QUICK_MINUTES = 10;
const QUICK_REST_SECONDS = 20;

/**
 * Cardio, stretches and mobility drills stay in the Library, but they are not sets-and-reps
 * moves, so the strength generator leaves them out (e.g. "Running · 2 × 12 reps").
 */
const NON_STRENGTH = new Set(['Cardio', 'Stretch', 'Mobility']);
export function isStrengthMove(e: Pick<Exercise, 'movementPattern'>): boolean {
  return e.movementPattern.length === 0 || e.movementPattern.some((p) => !NON_STRENGTH.has(p));
}

const ALLOWED: Record<Profile['experience'], Difficulty[]> = {
  beginner: ['beginner'],
  intermediate: ['beginner', 'intermediate'],
  advanced: ['beginner', 'intermediate', 'advanced'],
};

/** Balancing slots, in rotating order (SPEC 5.3 step 4). */
const SLOTS: ((e: Exercise) => boolean)[] = [
  (e) => e.movementPattern.some((p) => p === 'Squat' || p === 'Hinge' || p === 'Lunge'),
  (e) => e.movementPattern.includes('Push'),
  (e) => e.movementPattern.includes('Pull'),
  (e) => e.movementPattern.some((p) => p === 'Core' || p === 'Isolation'),
];

/** Small deterministic PRNG so the same seed gives the same workout. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedFromDate(date: string): number {
  let h = 2166136261;
  for (const ch of date) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** Exercises the profile can do: owned equipment, then experience (with fallback). */
export function availablePool(all: readonly Exercise[], profile: Pick<Profile, 'equipment' | 'experience'>) {
  const owned = all.filter((e) => isStrengthMove(e) && canDo(e, profile.equipment));
  const levels = ALLOWED[profile.experience];
  let pool = owned.filter((e) => levels.includes(e.difficulty));
  if (pool.length < 3) {
    // Let the next level down in (intermediate → beginner is already included, so this
    // matters for odd libraries), then fall back to everything owned rather than nothing.
    const down: Difficulty | undefined = profile.experience === 'advanced' ? 'intermediate' : 'beginner';
    pool = owned.filter((e) => levels.includes(e.difficulty) || e.difficulty === down);
    if (pool.length === 0) pool = owned;
  }
  return pool;
}

export interface GenerateInput {
  exercises: readonly Exercise[];
  profile: Profile;
  date: string;
  seed: number;
  /** Slugs done in recent workouts; preferred less. */
  recentSlugs?: readonly string[];
}

export function generateWorkout({ exercises, profile, date, seed, recentSlugs = [] }: GenerateInput): PlannedWorkout {
  const random = mulberry32(seed);
  const pool = availablePool(exercises, profile);
  const wanted = EXERCISES_FOR_LENGTH[profile.workoutMinutes] ?? 5;
  const recent = new Set(recentSlugs);

  // Shuffle once, then fresh (not recent) exercises first.
  const shuffled = pool
    .map((e) => ({ e, r: random() }))
    .sort((a, b) => a.r - b.r)
    .map(({ e }) => e)
    .sort((a, b) => Number(recent.has(a.slug)) - Number(recent.has(b.slug)));

  const picked: Exercise[] = [];
  const used = new Set<string>();
  for (let i = 0; picked.length < Math.min(wanted, shuffled.length); i++) {
    const slot = SLOTS[i % SLOTS.length];
    const next = shuffled.find((e) => !used.has(e.slug) && slot(e)) ?? shuffled.find((e) => !used.has(e.slug));
    if (!next) break;
    picked.push(next);
    used.add(next.slug);
  }

  const quick = profile.workoutMinutes <= QUICK_MINUTES;
  let items: PlannedExercise[] = picked.map((e) => {
    const t = targetsFor(e, profile.goal, profile.experience);
    return {
      slug: e.slug,
      name: e.name,
      ...t,
      ...(quick ? { sets: 2, restSeconds: Math.min(t.restSeconds, QUICK_REST_SECONDS) } : {}),
    };
  });

  // Too few exercises: add a set to each, up to the goal's maximum (SPEC 5.3 step 7).
  const limited = picked.length < wanted;
  if (limited && !quick) {
    const max = GOAL_TARGETS[profile.goal].maxSets;
    items = items.map((item) => ({ ...item, sets: Math.min(max, item.sets + 1) }));
  }

  // Fit the chosen length: drop sets first (not below 2), then drop exercises (SPEC 5.3 step 6).
  const limit = profile.workoutMinutes * 60;
  while (items.length > 0 && estimateSeconds(items) > limit) {
    const most = items.reduce((best, item, idx) => (item.sets > items[best].sets ? idx : best), 0);
    if (items[most].sets > 2) {
      items = items.map((item, idx) => (idx === most ? { ...item, sets: item.sets - 1 } : item));
    } else if (items.length > 1) {
      items = items.slice(0, -1);
    } else {
      break;
    }
  }

  return {
    id: `${date}-${seed}`,
    date,
    title: `Full Body · ${profile.workoutMinutes} min`,
    seed,
    profileStamp: profile.updatedAt,
    estimatedMinutes: Math.max(1, Math.round(estimateSeconds(items) / 60)),
    limitedPool: limited ? pool.length : undefined,
    items,
  };
}
