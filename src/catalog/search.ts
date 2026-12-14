import type { Exercise } from './types';

export interface SearchOptions {
  query?: string;
  /** Any of these primary or secondary muscles. */
  muscles?: readonly string[];
  /** Exercise uses any of these equipment types. */
  equipment?: readonly string[];
}

const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// Searchable text is built once per exercise and reused on every keystroke,
// so filtering a large licensed library stays cheap.
const haystacks = new WeakMap<Exercise, string>();
function haystackFor(exercise: Exercise): string {
  let text = haystacks.get(exercise);
  if (text === undefined) {
    text = normalize(
      [exercise.name, ...exercise.aliases, ...exercise.primaryMuscles, ...exercise.secondaryMuscles].join(' '),
    );
    haystacks.set(exercise, text);
  }
  return text;
}

/** Every word of the query must appear (as a word prefix or substring) in the name, aliases or muscles. */
export function matchesQuery(exercise: Exercise, query: string): boolean {
  return matchesWords(exercise, normalize(query).split(' ').filter(Boolean));
}

function matchesWords(exercise: Exercise, words: readonly string[]): boolean {
  if (!words.length) return true;
  const haystack = haystackFor(exercise);
  return words.every((w) => haystack.includes(w));
}

export function searchExercises(list: readonly Exercise[], options: SearchOptions): Exercise[] {
  const muscles = options.muscles ?? [];
  const equipment = options.equipment ?? [];
  const words = normalize(options.query ?? '').split(' ').filter(Boolean);
  return list.filter((e) => {
    if (words.length && !matchesWords(e, words)) return false;
    if (muscles.length && !muscles.some((m) => e.primaryMuscles.includes(m) || e.secondaryMuscles.includes(m)))
      return false;
    if (equipment.length && !equipment.some((q) => e.equipment.includes(q))) return false;
    return true;
  });
}
