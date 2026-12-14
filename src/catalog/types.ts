export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

/** One exercise, generated from movekit/catalog.json (see scripts/build-exercise-index.mjs). */
export interface Exercise {
  id: string;
  slug: string;
  name: string;
  aliases: string[];
  primaryMuscles: string[];
  secondaryMuscles: string[];
  equipment: string[];
  implementsNeeded: number | null;
  movementPattern: string[];
  difficulty: Difficulty;
  durationSeconds: number;
  description?: string;
  instructions: string[];
  commonMistakes: string[];
  /** Bundled MP4 (Metro asset id). */
  video: number;
  /** Bundled poster image (Metro asset id). */
  poster: number;
}
