import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getExercise } from '@/catalog';
import { ExerciseRow } from '@/components/exercise-card';
import { Icon } from '@/components/icons';
import { Badge, Button, IconButton, ScreenTitle, SectionTitle } from '@/components/ui';
import { useStore } from '@/storage/store';
import { EXPERIENCE_LABELS, GOAL_LABELS } from '@/storage/types';
import { colors as c, font, radius, space, tabTopInset } from '@/theme';
import { localDateKey } from '@/utils/dates';
import { repsLabel } from '@/workout/targets';
import { formatClock } from '@/workout/timer';

function greeting(date: Date) {
  const h = date.getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

export default function Today() {
  const { today, profile, active, history, startWorkout, shuffleToday } = useStore();
  const now = new Date();
  const doneToday = history.some((l) => localDateKey(new Date(l.finishedAt)) === localDateKey(now));

  if (!today || !profile) return null;

  const start = () => {
    if (!active) startWorkout();
    router.push('/workout/player');
  };

  const totalSets = today.items.reduce((n, i) => n + i.sets, 0);
  const lead = today.items.length ? getExercise(today.items[0].slug) : undefined;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.background }} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: space.lg + tabTopInset }]}>
        <ScreenTitle
          overline={now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
          title={greeting(now)}
          right={<IconButton icon="gear" label="Settings" onPress={() => router.push('/settings')} />}
        />

        {doneToday && !active ? (
          <View style={[styles.banner, { backgroundColor: c.successSoft }]}>
            <View style={[styles.bannerIcon, { backgroundColor: c.success }]}>
              <Icon name="check" size={16} color={c.background} strokeWidth={3} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[font.bodyStrong, { color: c.success }]}>Done for today</Text>
              <Text style={[font.small, { color: c.text }]}>Nice work. Want another? Shuffle for a fresh session.</Text>
            </View>
          </View>
        ) : null}

        <View style={[styles.workout, { borderColor: c.border }]}>
          {lead ? (
            <View style={styles.workoutStage}>
              <Image source={lead.poster} style={StyleSheet.absoluteFill} contentFit="cover" />
              <View style={styles.todayTag}>
                <Text style={[font.label, { color: c.accentText, fontSize: 11 }]}>Today</Text>
              </View>
            </View>
          ) : null}
          <View style={{ padding: space.lg, gap: space.base }}>
            <View style={{ gap: space.xs }}>
              <Text style={[font.heading, { color: c.text, fontSize: 30, lineHeight: 32 }]}>{today.title}</Text>
              <Text style={[font.small, { color: c.textMuted }]}>
                {GOAL_LABELS[profile.goal]} · {EXPERIENCE_LABELS[profile.experience]}
              </Text>
            </View>
            <View style={styles.numbers}>
              <Metric value={today.items.length} label="Exercises" />
              <View style={[styles.rule, { backgroundColor: c.border }]} />
              <Metric value={totalSets} label="Sets" />
              <View style={[styles.rule, { backgroundColor: c.border }]} />
              <Metric value={today.estimatedMinutes} label="Minutes" />
            </View>
            {today.limitedPool != null ? (
              <View style={styles.notice}>
                <Icon name="alert" size={16} color={c.warning} />
                <Text style={[font.small, { color: c.warning, flex: 1 }]}>
                  Your library has {today.limitedPool} exercise{today.limitedPool === 1 ? '' : 's'} for your equipment.
                  Add a MoveKit key or more equipment for more variety.
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* Actions live in the scroll content, not a pinned footer: native tabs float over the
            bottom of the screen on iOS and can't be measured, but they do inset the ScrollView. */}
        <View style={styles.actions}>
          {active ? <Badge label="Workout in progress" tone="accent" /> : null}
          <View style={styles.actionsRow}>
            <IconButton
              icon="shuffle"
              label="Shuffle"
              size={64}
              onPress={shuffleToday}
              disabled={Boolean(active)}
              accessibilityHint="Generates a different workout with the same settings"
            />
            <Button
              label={active ? 'Resume workout' : doneToday ? 'Start another' : 'Start workout'}
              icon="play"
              large
              onPress={start}
              disabled={today.items.length === 0}
              style={{ flex: 1 }}
            />
          </View>
        </View>

        <View>
          <SectionTitle>The plan</SectionTitle>
          <View style={{ gap: space.sm }}>
            {today.items.map((item, idx) => {
              const exercise = getExercise(item.slug);
              const row = (
                <ExerciseRow
                  index={idx + 1}
                  name={item.name}
                  poster={exercise?.poster}
                  detail={exercise?.primaryMuscles.join(' · ')}
                  meta={`${item.sets} × ${repsLabel(item.reps)} · rest ${formatClock(item.restSeconds)}`}
                />
              );
              return exercise ? (
                <Pressable
                  key={`${item.slug}-${idx}`}
                  onPress={() => router.push({ pathname: '/exercise/[slug]', params: { slug: item.slug } })}
                  accessibilityRole="link"
                  accessibilityHint="Opens exercise details"
                  style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
                  {row}
                </Pressable>
              ) : (
                <View key={`${item.slug}-${idx}`}>{row}</View>
              );
            })}
            {today.items.length === 0 ? (
              <Text style={[font.body, { color: c.textMuted }]}>
                No exercises match your equipment yet. Change your equipment in Settings.
              </Text>
            ) : null}
          </View>
        </View>
      </ScrollView>

    </SafeAreaView>
  );
}

function Metric({ value, label }: { value: number; label: string }) {
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <Text style={[font.stat, { color: c.text }]}>{value}</Text>
      <Text style={[font.label, { color: c.textMuted, fontSize: 11 }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.lg, gap: space.xl, paddingBottom: space.xxl },
  banner: { flexDirection: 'row', alignItems: 'center', gap: space.md, borderRadius: radius.md, borderCurve: 'continuous', padding: space.base },
  bannerIcon: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  workout: { backgroundColor: c.surface, borderRadius: radius.lg, borderCurve: 'continuous', borderWidth: 1, overflow: 'hidden' },
  workoutStage: { height: 180, backgroundColor: c.stage },
  todayTag: {
    position: 'absolute',
    top: space.md,
    left: space.md,
    backgroundColor: c.accent,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  numbers: { flexDirection: 'row', alignItems: 'center', gap: space.base },
  rule: { width: 1, alignSelf: 'stretch' },
  notice: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  actions: { gap: space.sm, marginTop: -space.sm },
  actionsRow: { flexDirection: 'row', gap: space.md, alignItems: 'center' },
});
