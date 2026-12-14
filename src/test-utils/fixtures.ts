// Test-only fixtures. The app never uses these: it reads movekit/catalog.json.
import type { Exercise } from '@/catalog/types';
import type { Profile, WorkoutLog } from '@/storage/types';

let n = 0;
export function makeExercise(partial: Partial<Exercise> & Pick<Exercise, 'slug'>): Exercise {
  n++;
  return {
    id: String(n),
    name: partial.slug.replace(/-/g, ' '),
    aliases: [],
    primaryMuscles: ['Quadriceps'],
    secondaryMuscles: [],
    equipment: ['Bodyweight'],
    implementsNeeded: null,
    movementPattern: ['Squat'],
    difficulty: 'beginner',
    durationSeconds: 5,
    instructions: [],
    commonMistakes: [],
    video: 1,
    poster: 1,
    ...partial,
  };
}

export const library: Exercise[] = [
  makeExercise({ slug: 'goblet-squat', name: 'Goblet Squat', equipment: ['Dumbbell'], movementPattern: ['Squat'], aliases: ['DB Goblet Squat'], primaryMuscles: ['Glutes', 'Quadriceps'] }),
  makeExercise({ slug: 'single-leg-rdl', name: 'Single Legged Romanian Deadlift', movementPattern: ['Hinge'], primaryMuscles: ['Hamstrings'] }),
  makeExercise({ slug: 'supermans', name: 'Supermans', movementPattern: ['Core'], primaryMuscles: ['Lower Back'] }),
  makeExercise({ slug: 'db-press', name: 'Dumbbell Seated Overhead Press', equipment: ['Dumbbell', 'Bench'], movementPattern: ['Push'], primaryMuscles: ['Shoulders'], secondaryMuscles: ['Triceps'] }),
  makeExercise({ slug: 'pulldown', name: 'Machine Pulldown', equipment: ['Cable Machine'], movementPattern: ['Pull'], primaryMuscles: ['Back'] }),
  makeExercise({ slug: 'row', name: 'Cable Row', equipment: ['Cable Machine'], movementPattern: ['Pull'], primaryMuscles: ['Back'], secondaryMuscles: ['Biceps'] }),
  makeExercise({ slug: 'pec-fly', name: 'Machine Pec Fly', equipment: ['Machine'], movementPattern: ['Isolation'], primaryMuscles: ['Chest'] }),
  makeExercise({ slug: 'kb-swing', name: 'Kettlebell Swing', equipment: ['Kettlebell'], movementPattern: ['Hinge'], difficulty: 'intermediate', primaryMuscles: ['Glutes'] }),
  makeExercise({ slug: 'hip-thrust', name: 'Barbell Hip Thrust', equipment: ['Barbell', 'Bench'], movementPattern: ['Hinge'], difficulty: 'intermediate', primaryMuscles: ['Glutes'] }),
];

export function makeProfile(partial: Partial<Profile> = {}): Profile {
  return {
    version: 1,
    goal: 'build_muscle',
    experience: 'beginner',
    equipment: ['Bodyweight'],
    workoutMinutes: 30,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    ...partial,
  };
}

export function makeLog(finishedAt: Date, id = finishedAt.toISOString()): WorkoutLog {
  return {
    id,
    workout: {
      id,
      date: '2026-12-01',
      title: 'Full Body · 30 min',
      seed: 1,
      profileStamp: '',
      estimatedMinutes: 30,
      items: [],
    },
    startedAt: finishedAt.toISOString(),
    finishedAt: finishedAt.toISOString(),
    durationSeconds: 1800,
    completedSets: [],
    endedEarly: false,
  };
}
