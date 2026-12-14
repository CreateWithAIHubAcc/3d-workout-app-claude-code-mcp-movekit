import type { Exercise } from './types';

export const BODYWEIGHT = 'Bodyweight';

/** True when the user owns every piece of equipment the exercise lists (SPEC Q1: "all required"). */
export function canDo(exercise: Pick<Exercise, 'equipment'>, userEquipment: readonly string[]): boolean {
  const owned = new Set([...userEquipment, BODYWEIGHT]);
  return exercise.equipment.every((item) => owned.has(item));
}

export function equipmentLabel(exercise: Pick<Exercise, 'equipment' | 'implementsNeeded'>): string {
  const [first, ...rest] = exercise.equipment;
  const count = exercise.implementsNeeded && exercise.implementsNeeded > 1 ? ` × ${exercise.implementsNeeded}` : '';
  return [first + count, ...rest].join(', ');
}
