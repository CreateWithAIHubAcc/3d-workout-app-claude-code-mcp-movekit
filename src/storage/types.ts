export type Goal = 'build_muscle' | 'get_stronger' | 'general_fitness';
export type Experience = 'beginner' | 'intermediate' | 'advanced';
export type WorkoutMinutes = 10 | 20 | 30 | 45 | 60;

export interface Profile {
  version: 1;
  goal: Goal;
  experience: Experience;
  /** MoveKit equipment names; always includes "Bodyweight". */
  equipment: string[];
  workoutMinutes: WorkoutMinutes;
  createdAt: string;
  updatedAt: string;
}

export interface PlannedExercise {
  /** Join key back to the catalog. */
  slug: string;
  /** Copied so history survives library changes. */
  name: string;
  sets: number;
  /** "10" or "8 per side". */
  reps: string;
  restSeconds: number;
}

export interface PlannedWorkout {
  id: string;
  /** Local date, e.g. "2026-12-15". */
  date: string;
  title: string;
  seed: number;
  /** Profile.updatedAt the workout was generated from. */
  profileStamp: string;
  estimatedMinutes: number;
  /** Set when the pool was smaller than the length called for. */
  limitedPool?: number;
  items: PlannedExercise[];
}

export interface CompletedSet {
  slug: string;
  setNumber: number;
  completedAt: string;
}

export interface ActiveSession {
  workout: PlannedWorkout;
  startedAt: string;
  completedSets: CompletedSet[];
  /** Index into workout.items of the exercise being done (or coming up after rest). */
  exerciseIndex: number;
  /** 1-based set number being done (or coming up after rest). */
  setNumber: number;
  /** Clock-based rest timer; null while working. */
  restEndsAt: string | null;
}

export interface WorkoutLog {
  id: string;
  workout: PlannedWorkout;
  startedAt: string;
  finishedAt: string;
  durationSeconds: number;
  completedSets: CompletedSet[];
  endedEarly: boolean;
}

export const GOAL_LABELS: Record<Goal, string> = {
  build_muscle: 'Build muscle',
  get_stronger: 'Get stronger',
  general_fitness: 'General fitness',
};

export const EXPERIENCE_LABELS: Record<Experience, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export const WORKOUT_LENGTHS: WorkoutMinutes[] = [10, 20, 30, 45, 60];
