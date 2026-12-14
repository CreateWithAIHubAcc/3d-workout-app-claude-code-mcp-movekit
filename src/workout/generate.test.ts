import { canDo } from '@/catalog/equipment';
import { library, makeExercise, makeProfile } from '@/test-utils/fixtures';

import { availablePool, generateWorkout } from './generate';
import { estimateSeconds, GOAL_TARGETS } from './targets';

const all = ['Bodyweight', 'Dumbbell', 'Bench', 'Cable Machine', 'Machine', 'Kettlebell', 'Barbell'];

describe('generateWorkout', () => {
  it('only uses exercises the user has equipment for', () => {
    for (const equipment of [['Bodyweight'], ['Bodyweight', 'Dumbbell'], all]) {
      const profile = makeProfile({ equipment, experience: 'advanced', workoutMinutes: 60 });
      const w = generateWorkout({ exercises: library, profile, date: '2026-12-15', seed: 7 });
      expect(w.items.length).toBeGreaterThan(0);
      for (const item of w.items) {
        const ex = library.find((e) => e.slug === item.slug)!;
        expect(canDo(ex, equipment)).toBe(true);
      }
    }
  });

  it('requires every listed piece of equipment', () => {
    const profile = makeProfile({ equipment: ['Dumbbell'], workoutMinutes: 60 });
    const w = generateWorkout({ exercises: library, profile, date: '2026-12-15', seed: 1 });
    expect(w.items.map((i) => i.slug)).not.toContain('db-press'); // needs a bench too
  });

  it('is deterministic for the same seed and varies with another', () => {
    const profile = makeProfile({ equipment: all, experience: 'advanced' });
    const a = generateWorkout({ exercises: library, profile, date: '2026-12-15', seed: 42 });
    const b = generateWorkout({ exercises: library, profile, date: '2026-12-15', seed: 42 });
    expect(a).toEqual(b);
    const seeds = [1, 2, 3, 4, 5, 6].map(
      (seed) => generateWorkout({ exercises: library, profile, date: '2026-12-15', seed }).items.map((i) => i.slug).join(),
    );
    expect(new Set(seeds).size).toBeGreaterThan(1);
  });

  it('never repeats an exercise', () => {
    const profile = makeProfile({ equipment: all, experience: 'advanced', workoutMinutes: 60 });
    const w = generateWorkout({ exercises: library, profile, date: '2026-12-15', seed: 3 });
    expect(new Set(w.items.map((i) => i.slug)).size).toBe(w.items.length);
  });

  it('fits the chosen length', () => {
    for (const goal of ['build_muscle', 'get_stronger', 'general_fitness'] as const) {
      for (const workoutMinutes of [10, 20, 30, 45, 60] as const) {
        const profile = makeProfile({ goal, workoutMinutes, equipment: all, experience: 'advanced' });
        const w = generateWorkout({ exercises: library, profile, date: '2026-12-15', seed: 9 });
        expect(estimateSeconds(w.items)).toBeLessThanOrEqual(workoutMinutes * 60 + 1);
        expect(w.items.length).toBeGreaterThan(0);
      }
    }
  });

  it('flags a small pool and adds a set, within the goal maximum', () => {
    const profile = makeProfile({ equipment: ['Bodyweight'], goal: 'general_fitness', workoutMinutes: 60 });
    const w = generateWorkout({ exercises: library, profile, date: '2026-12-15', seed: 1 });
    expect(w.limitedPool).toBe(2);
    for (const item of w.items) expect(item.sets).toBeLessThanOrEqual(GOAL_TARGETS.general_fitness.maxSets);
    expect(w.items[0].sets).toBe(GOAL_TARGETS.general_fitness.sets.beginner + 1);
  });

  it('marks one-sided exercises "per side" and shortens rest for isolation/core', () => {
    const profile = makeProfile({ equipment: ['Bodyweight'], goal: 'build_muscle', workoutMinutes: 60 });
    const w = generateWorkout({ exercises: library, profile, date: '2026-12-15', seed: 1 });
    expect(w.items.find((i) => i.slug === 'single-leg-rdl')?.reps).toMatch(/per side/);
    expect(w.items.find((i) => i.slug === 'supermans')?.restSeconds).toBe(60);
  });

  it('makes a 10-minute session a 3-exercise circuit with short rests', () => {
    for (const goal of ['build_muscle', 'get_stronger', 'general_fitness'] as const) {
      const profile = makeProfile({ goal, equipment: all, experience: 'advanced', workoutMinutes: 10 });
      const w = generateWorkout({ exercises: library, profile, date: '2026-12-15', seed: 4 });
      expect(w.items).toHaveLength(3);
      for (const item of w.items) {
        expect(item.sets).toBe(2);
        expect(item.restSeconds).toBeLessThanOrEqual(20);
      }
      expect(estimateSeconds(w.items)).toBeLessThanOrEqual(600);
    }
  });

  it('leaves cardio, stretches and mobility drills out of the plan', () => {
    const extra = [
      makeExercise({ slug: 'running', name: 'Running', movementPattern: ['Cardio'] }),
      makeExercise({ slug: 'stretch', name: 'Hip Stretch', movementPattern: ['Stretch'] }),
      makeExercise({ slug: 'mobility', name: 'Hip Switches', movementPattern: ['Mobility'] }),
      makeExercise({ slug: 'jump-rope', name: 'Jump Rope', movementPattern: ['Cardio', 'Plyometric'] }),
    ];
    const pool = availablePool([...library, ...extra], { equipment: ['Bodyweight'], experience: 'advanced' });
    const slugs = pool.map((e) => e.slug);
    expect(slugs).not.toContain('running');
    expect(slugs).not.toContain('stretch');
    expect(slugs).not.toContain('mobility');
    expect(slugs).toContain('jump-rope');
  });

  it('prefers exercises not done recently', () => {
    const profile = makeProfile({ equipment: all, experience: 'advanced', workoutMinutes: 20 });
    const w = generateWorkout({
      exercises: library,
      profile,
      date: '2026-12-15',
      seed: 5,
      recentSlugs: ['goblet-squat', 'single-leg-rdl'],
    });
    expect(w.items.map((i) => i.slug)).not.toContain('goblet-squat');
  });
});

describe('availablePool', () => {
  it('beginners get beginner exercises, advanced get everything', () => {
    expect(availablePool(library, { equipment: all, experience: 'beginner' }).every((e) => e.difficulty === 'beginner')).toBe(true);
    expect(availablePool(library, { equipment: all, experience: 'advanced' })).toHaveLength(library.length);
  });

  it('falls back to anything owned rather than an empty workout', () => {
    const onlyHard = [makeExercise({ slug: 'hard', difficulty: 'advanced' })];
    expect(availablePool(onlyHard, { equipment: [], experience: 'beginner' })).toHaveLength(1);
  });
});
