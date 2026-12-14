import { exercises as generated, libraryMeta } from '@/generated/exercises';

import { BODYWEIGHT } from './equipment';
import type { Exercise } from './types';

export { BODYWEIGHT, canDo, equipmentLabel } from './equipment';
export type { Difficulty, Exercise } from './types';

/** Every imported exercise. The only source is movekit/catalog.json. */
export const exercises: readonly Exercise[] = [...generated].sort((a, b) => a.name.localeCompare(b.name));

export const library = libraryMeta;

const bySlug = new Map(exercises.map((e) => [e.slug, e]));

export function getExercise(slug: string): Exercise | undefined {
  return bySlug.get(slug);
}

function countValues(pick: (e: Exercise) => string[], list: readonly Exercise[]) {
  const counts = new Map<string, number>();
  for (const e of list) for (const v of new Set(pick(e))) counts.set(v, (counts.get(v) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }));
}

/** Filter values found in the imported data — never a hard-coded list. */
export function getFilters(list: readonly Exercise[] = exercises) {
  const equipment = countValues((e) => e.equipment, list);
  if (!equipment.some((e) => e.name === BODYWEIGHT)) equipment.push({ name: BODYWEIGHT, count: 0 });
  return {
    muscles: countValues((e) => e.primaryMuscles, list),
    equipment,
  };
}

