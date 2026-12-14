import { StyleSheet, Text, View } from 'react-native';

import { BODYWEIGHT, canDo, exercises, getFilters } from '@/catalog';
import { Chip, OptionCard } from '@/components/ui';
import {
  EXPERIENCE_LABELS,
  GOAL_LABELS,
  WORKOUT_LENGTHS,
  type Experience,
  type Goal,
  type WorkoutMinutes,
} from '@/storage/types';
import { font, space, useColors } from '@/theme';
import { EXERCISES_FOR_LENGTH } from '@/workout/generate';

const GOAL_HINTS: Record<Goal, string> = {
  build_muscle: 'Moderate weights, 8–12 reps',
  get_stronger: 'Heavier weights, fewer reps, longer rest',
  general_fitness: 'Lighter, higher reps, shorter rest',
};

const EXPERIENCE_HINTS: Record<Experience, string> = {
  beginner: 'New to training, or coming back',
  intermediate: 'Training regularly for 6 months or more',
  advanced: 'Training consistently for 2 years or more',
};

export function GoalOptions({ value, onChange }: { value?: Goal; onChange: (g: Goal) => void }) {
  return (
    <View style={styles.list} accessibilityRole="radiogroup">
      {(Object.keys(GOAL_LABELS) as Goal[]).map((g) => (
        <OptionCard key={g} title={GOAL_LABELS[g]} subtitle={GOAL_HINTS[g]} selected={value === g} onPress={() => onChange(g)} />
      ))}
    </View>
  );
}

export function ExperienceOptions({ value, onChange }: { value?: Experience; onChange: (e: Experience) => void }) {
  return (
    <View style={styles.list} accessibilityRole="radiogroup">
      {(Object.keys(EXPERIENCE_LABELS) as Experience[]).map((e) => (
        <OptionCard
          key={e}
          title={EXPERIENCE_LABELS[e]}
          subtitle={EXPERIENCE_HINTS[e]}
          selected={value === e}
          onPress={() => onChange(e)}
        />
      ))}
    </View>
  );
}

export function LengthOptions({ value, onChange }: { value?: WorkoutMinutes; onChange: (m: WorkoutMinutes) => void }) {
  return (
    <View style={styles.list} accessibilityRole="radiogroup">
      {WORKOUT_LENGTHS.map((m) => (
        <OptionCard
          key={m}
          title={`${m} minutes`}
          subtitle={m <= 10 ? `Quick circuit · ${EXERCISES_FOR_LENGTH[m]} exercises, short rests` : `Up to ${EXERCISES_FOR_LENGTH[m]} exercises`}
          selected={value === m}
          onPress={() => onChange(m)}
        />
      ))}
    </View>
  );
}

const ALL_EQUIPMENT = getFilters().equipment.map((e) => e.name);
const HOME = [BODYWEIGHT, 'Dumbbell', 'Bench', 'Band', 'Kettlebell'];

const PRESETS: { id: string; title: string; subtitle: string; items: string[] }[] = [
  { id: 'bodyweight', title: 'Bodyweight only', subtitle: 'No equipment at all', items: [BODYWEIGHT] },
  {
    id: 'home',
    title: 'Home',
    subtitle: 'Dumbbells, bench, bands, kettlebell',
    // Only equipment the imported library actually uses, so the preset stays "selected".
    items: HOME.filter((i) => i === BODYWEIGHT || ALL_EQUIPMENT.includes(i)),
  },
  { id: 'gym', title: 'Full gym', subtitle: 'Everything, machines included', items: ALL_EQUIPMENT },
];

const sameSet = (a: readonly string[], b: readonly string[]) => {
  const x = new Set([BODYWEIGHT, ...a]);
  const y = new Set([BODYWEIGHT, ...b]);
  return x.size === y.size && [...x].every((v) => y.has(v));
};

export function availableCount(equipment: readonly string[]) {
  return exercises.filter((e) => canDo(e, equipment)).length;
}

/** Presets plus a toggle per equipment type found in the imported library. Bodyweight is always on. */
export function EquipmentPicker({ value, onChange }: { value: string[]; onChange: (items: string[]) => void }) {
  const c = useColors();
  const selected = new Set([BODYWEIGHT, ...value]);
  const count = availableCount(value);

  const toggle = (item: string) => {
    if (item === BODYWEIGHT) return;
    const next = new Set(selected);
    if (next.has(item)) next.delete(item);
    else next.add(item);
    onChange([...next]);
  };

  return (
    <View style={{ gap: space.xl }}>
      <View style={styles.list} accessibilityRole="radiogroup">
        {PRESETS.map((p) => (
          <OptionCard
            key={p.id}
            title={p.title}
            subtitle={p.subtitle}
            selected={sameSet(value, p.items)}
            onPress={() => onChange([...new Set([BODYWEIGHT, ...p.items])])}
          />
        ))}
      </View>
      <View style={{ gap: space.sm }}>
        <Text style={[font.bodyStrong, { color: c.text }]}>Fine-tune</Text>
        <View style={styles.chips}>
          {ALL_EQUIPMENT.map((item) => (
            <Chip
              key={item}
              label={item === BODYWEIGHT ? `${item} (always)` : item}
              selected={selected.has(item)}
              disabled={item === BODYWEIGHT}
              onPress={() => toggle(item)}
            />
          ))}
        </View>
      </View>
      <Text
        style={[font.bodyStrong, { color: count ? c.accent : c.danger }]}
        accessibilityLiveRegion="polite">
        {count
          ? `${count} of ${exercises.length} exercises available with this equipment.`
          : 'None of the current exercises match this equipment. Add Bodyweight or more equipment.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
