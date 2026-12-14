import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { getExercise } from '@/catalog';
import { ExerciseRow } from '@/components/exercise-card';
import { Badge, SectionTitle } from '@/components/ui';
import { useStore } from '@/storage/store';
import { font, space, useColors } from '@/theme';
import { formatDay, formatDuration } from '@/utils/dates';
import { repsLabel } from '@/workout/targets';

/** Read-only view of one past workout. */
export default function SessionDetail() {
  const c = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { history } = useStore();
  const log = history.find((l) => l.id === id);

  if (!log) {
    return (
      <View style={[styles.missing, { backgroundColor: c.background }]}>
        <Text style={[font.body, { color: c.textMuted }]}>Workout not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: c.background }} contentContainerStyle={styles.content}>
      <View style={{ gap: space.sm }}>
        <Text style={[font.label, { color: c.accent }]}>{formatDay(log.finishedAt)}</Text>
        <Text style={[font.title, { color: c.text }]} accessibilityRole="header">
          {log.workout.title}
        </Text>
        <View style={styles.meta}>
          {log.endedEarly ? <Badge label="Ended early" /> : <Badge label="Complete" tone="success" />}
          <Text style={[font.small, font.number, { color: c.textMuted }]}>
            {formatDuration(log.durationSeconds)} · {log.completedSets.length} sets done
          </Text>
        </View>
      </View>
      <SectionTitle>Exercises</SectionTitle>
      <View style={{ gap: space.sm }}>
        {log.workout.items.map((item, idx) => {
          const done = log.completedSets.filter((s) => s.slug === item.slug).length;
          const exercise = getExercise(item.slug);
          const row = (
            <ExerciseRow
              index={idx + 1}
              name={item.name}
              poster={exercise?.poster}
              detail={exercise ? undefined : 'No longer in your library'}
              meta={`${done} of ${item.sets} sets · ${repsLabel(item.reps)}`}
              done={done >= item.sets}
            />
          );
          return exercise ? (
            <Pressable
              key={`${item.slug}-${idx}`}
              onPress={() => router.push({ pathname: '/exercise/[slug]', params: { slug: item.slug } })}
              accessibilityRole="link">
              {row}
            </Pressable>
          ) : (
            <View key={`${item.slug}-${idx}`}>{row}</View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.lg, gap: space.lg, paddingBottom: space.xxl },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.xs },
});
