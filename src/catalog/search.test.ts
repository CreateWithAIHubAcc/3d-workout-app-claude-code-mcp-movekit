import { library } from '@/test-utils/fixtures';

import { searchExercises } from './search';

const slugs = (list: { slug: string }[]) => list.map((e) => e.slug).sort();

describe('searchExercises', () => {
  it('matches name, alias and muscle, ignoring case', () => {
    expect(slugs(searchExercises(library, { query: 'GOBLET' }))).toEqual(['goblet-squat']);
    expect(slugs(searchExercises(library, { query: 'db goblet' }))).toEqual(['goblet-squat']);
    expect(slugs(searchExercises(library, { query: 'triceps' }))).toEqual(['db-press']);
  });

  it('tolerates partial words', () => {
    expect(slugs(searchExercises(library, { query: 'pull' }))).toEqual(['pulldown']);
    expect(slugs(searchExercises(library, { query: 'mach' }))).toEqual(['pec-fly', 'pulldown']);
  });

  it('ORs within a filter row and ANDs across rows', () => {
    expect(slugs(searchExercises(library, { muscles: ['Chest', 'Shoulders'] }))).toEqual(['db-press', 'pec-fly']);
    expect(slugs(searchExercises(library, { muscles: ['Glutes'], equipment: ['Dumbbell'] }))).toEqual(['goblet-squat']);
  });

  it('returns everything with no filters, nothing when nothing matches', () => {
    expect(searchExercises(library, {})).toHaveLength(library.length);
    expect(searchExercises(library, { query: 'zzz' })).toHaveLength(0);
  });
});
