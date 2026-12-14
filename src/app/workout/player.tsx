// Workout player. Layout rules: DESIGN.md §6 "Workout player".
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { getExercise } from '@/catalog';
import { ExerciseRow } from '@/components/exercise-card';
import { ExerciseVideo } from '@/components/exercise-video';
import { FadeIn } from '@/components/fade-in';
import { Button, IconButton } from '@/components/ui';
import { useStore } from '@/storage/store';
import type { WorkoutLog } from '@/storage/types';
import { families, font, playerColors as c, radius, space } from '@/theme';
import { playRestDoneCue, setDoneHaptic, workoutDoneHaptic } from '@/workout/rest-cue';
import { repsLabel } from '@/workout/targets';
import { formatClock, secondsLeft } from '@/workout/timer';
import { useScreenAwake } from '@/workout/use-screen-awake';

function useNow(running: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 250);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [running]);
  return now;
}

/** "12" → { count: "12" }, "10 per side" → { count: "10", note: "per side" }. */
function splitReps(reps: string): { count: string; note?: string } {
  const m = /^(\d+)\s*(.*)$/.exec(reps);
  return m ? { count: m[1], note: m[2] || undefined } : { count: reps };
}

export default function Player() {
  useScreenAwake();
  const { height } = useWindowDimensions();
  const { active, completeSet, skipExercise, addRest, endRest, endWorkout } = useStore();
  const [showList, setShowList] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const resting = Boolean(active?.restEndsAt);
  const now = useNow(resting);
  const left = secondsLeft(active?.restEndsAt ?? null, now);
  const cueFired = useRef<string | null>(null);
  const leaving = useRef(false);

  const goToSummary = (log: WorkoutLog | null) => {
    leaving.current = true;
    if (log) router.replace({ pathname: '/workout/summary', params: { id: log.id } });
    else router.replace('/');
  };

  // Rest is over: cue once, then show the next set.
  useEffect(() => {
    const endsAt = active?.restEndsAt;
    if (endsAt && left === 0 && cueFired.current !== endsAt) {
      cueFired.current = endsAt;
      playRestDoneCue();
      endRest();
    }
  }, [active?.restEndsAt, left, endRest]);

  useEffect(() => {
    // Opened with no workout in progress (e.g. a stale link): go back to Today.
    if (!active && !leaving.current) router.replace('/');
  }, [active]);

  if (!active) return null;

  const { workout, exerciseIndex, setNumber } = active;
  const item = workout.items[exerciseIndex];
  const exercise = getExercise(item.slug);
  const sameAsBefore = resting && setNumber > 1;
  const nextUp = workout.items[exerciseIndex + 1];
  const lastDone = active.completedSets[active.completedSets.length - 1];
  const restTotal = lastDone ? secondsLeft(active.restEndsAt, Date.parse(lastDone.completedAt)) : left;
  const reps = splitReps(item.reps);

  const onSetDone = () => {
    setDoneHaptic();
    const log = completeSet();
    if (log) {
      workoutDoneHaptic();
      goToSummary(log);
    }
  };
  const onSkip = () => {
    const log = skipExercise();
    if (log) goToSummary(log);
  };

  const progress = (
    <View style={styles.progress} accessibilityLabel={`Exercise ${exerciseIndex + 1} of ${workout.items.length}`}>
      {workout.items.map((_, i) => (
        <View
          key={i}
          style={[
            styles.progressSegment,
            { backgroundColor: i <= exerciseIndex ? c.accent : resting ? c.surfaceAlt : 'rgba(10,10,9,0.12)' },
          ]}
        />
      ))}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <StatusBar style={resting ? 'light' : 'dark'} />

      {resting ? (
        <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
          <View style={styles.topBar}>
            <IconButton icon="close" label="End workout" onPress={() => setConfirmEnd(true)} />
            <View style={{ flex: 1, gap: space.sm }}>
              {progress}
            </View>
            <IconButton icon="list" label="Show whole workout" onPress={() => setShowList(true)} />
          </View>
          <FadeIn key={`rest-${active.restEndsAt}`} style={{ flex: 1 }} rise={12}>
            <ScrollView contentContainerStyle={styles.restBody}>
              <Text style={[font.label, { color: c.accent, letterSpacing: 3 }]}>Rest</Text>
              <RestRing secondsLeft={left} total={restTotal} />
              <View style={styles.restButtons}>
                <Button label="+15 s" variant="secondary" onPress={() => addRest(15)} style={{ flex: 1 }} />
                <Button label="Skip rest" onPress={endRest} style={{ flex: 1 }} />
              </View>
              <View style={styles.upNext}>
                {exercise ? <Image source={exercise.poster} style={styles.upNextPoster} contentFit="cover" /> : null}
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={[font.label, { color: c.textMuted, fontSize: 11 }]}>Up next</Text>
                  <Text style={[font.heading, { color: c.text, fontSize: 22, lineHeight: 24 }]}>{item.name}</Text>
                  <Text style={[font.small, { color: c.textMuted }]}>
                    {sameAsBefore
                      ? `Set ${setNumber} of ${item.sets} · same exercise`
                      : `Set 1 of ${item.sets} · ${repsLabel(item.reps)}`}
                  </Text>
                </View>
              </View>
            </ScrollView>
          </FadeIn>
        </SafeAreaView>
      ) : (
        <View style={{ flex: 1 }}>
          {/* The stage: a seamless light panel in the clips' own backdrop colour. */}
          <View style={[styles.stage, { height: Math.max(300, height * 0.52) }]}>
            <SafeAreaView edges={['top']} style={{ flex: 1 }}>
              <View style={styles.topBar}>
                <IconButton icon="close" label="End workout" tone="stage" onPress={() => setConfirmEnd(true)} />
                <View style={{ flex: 1, gap: 6 }}>
                  {progress}
                  <Text style={[font.label, { color: c.stageText, fontSize: 11, textAlign: 'center' }]}>
                    Exercise {exerciseIndex + 1} / {workout.items.length}
                  </Text>
                </View>
                <IconButton icon="list" label="Show whole workout" tone="stage" onPress={() => setShowList(true)} />
              </View>
              <FadeIn key={`clip-${exerciseIndex}`} style={{ flex: 1 }} rise={0} duration={350}>
                {exercise ? <ExerciseVideo exercise={exercise} fill rounded={false} zoom={1.2} /> : null}
              </FadeIn>
            </SafeAreaView>
          </View>

          <SafeAreaView edges={['bottom']} style={{ flex: 1 }}>
            <FadeIn key={`info-${exerciseIndex}`} style={styles.workBody}>
              <Text style={[font.heading, { color: c.text }]} numberOfLines={2} accessibilityRole="header">
                {item.name}
              </Text>
              <View style={styles.numbers}>
                <View style={{ flex: 1 }} accessibilityLabel={`Set ${setNumber} of ${item.sets}`} accessibilityLiveRegion="polite">
                  <Text style={[font.label, { color: c.textMuted }]}>Set</Text>
                  <Text style={styles.bigNumber}>
                    {setNumber}
                    <Text style={styles.bigNumberOf}>/{item.sets}</Text>
                  </Text>
                </View>
                <View style={[styles.divider, { backgroundColor: c.border }]} />
                <View style={{ flex: 1 }} accessibilityLabel={repsLabel(item.reps)}>
                  <Text style={[font.label, { color: c.textMuted }]}>{reps.note ? `Reps ${reps.note}` : 'Reps'}</Text>
                  <Text style={[styles.bigNumber, { color: c.accent }]}>{reps.count}</Text>
                </View>
              </View>
              {nextUp && setNumber === item.sets ? (
                <Text style={[font.small, { color: c.textMuted }]} numberOfLines={1}>
                  Last set · then {nextUp.name}
                </Text>
              ) : null}
            </FadeIn>

            {/* Thumb zone */}
            <View style={styles.workFooter}>
              <Button label="Set done" icon="check" large onPress={onSetDone} />
              <Button label="Skip exercise" variant="ghost" onPress={onSkip} />
            </View>
          </SafeAreaView>
        </View>
      )}

      {showList ? <WorkoutList onClose={() => setShowList(false)} /> : null}
      {confirmEnd ? (
        <Sheet onClose={() => setConfirmEnd(false)}>
          <Text style={[font.heading, { color: c.text }]}>End workout?</Text>
          <Text style={[font.body, { color: c.textMuted }]}>
            {active.completedSets.length
              ? `Save what you've done so far (${active.completedSets.length} sets)?`
              : "You haven't finished a set yet, so there's nothing to save."}
          </Text>
          <View style={{ gap: space.sm, marginTop: space.sm }}>
            {active.completedSets.length ? (
              <Button label="Save and end" onPress={() => goToSummary(endWorkout(true))} />
            ) : null}
            <Button label="Keep going" variant="secondary" onPress={() => setConfirmEnd(false)} />
            <Button label="Discard workout" variant="danger" onPress={() => goToSummary(endWorkout(false))} />
          </View>
        </Sheet>
      ) : null}
    </View>
  );
}

function RestRing({ secondsLeft: left, total }: { secondsLeft: number; total: number }) {
  const { width } = useWindowDimensions();
  const size = Math.min(300, width - space.lg * 4);
  const stroke = 14;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const fraction = total > 0 ? Math.min(1, left / total) : 0;
  return (
    <View
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
      accessibilityRole="timer"
      accessibilityLabel={`${left} seconds of rest left`}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={c.surfaceAlt} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={c.accent}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={circumference * (1 - fraction)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <Text style={[font.hero, { color: c.text, fontSize: size * 0.32, lineHeight: size * 0.32 }]}>
        {formatClock(left)}
      </Text>
      <Text style={[font.label, { color: c.textMuted }]}>of {formatClock(total)}</Text>
    </View>
  );
}

/** Bottom sheet: the actions sit in the thumb zone, not a centred web-style dialog. */
function Sheet({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <View style={styles.overlay}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" accessibilityRole="button" />
      <FadeIn rise={40} style={styles.sheet}>
        <SafeAreaView edges={['bottom']} style={{ gap: space.md }} accessibilityViewIsModal>
          <View style={styles.grabber} />
          {children}
        </SafeAreaView>
      </FadeIn>
    </View>
  );
}

function WorkoutList({ onClose }: { onClose: () => void }) {
  const { active } = useStore();
  const { height } = useWindowDimensions();
  if (!active) return null;
  return (
    <Sheet onClose={onClose}>
      <Text style={[font.heading, { color: c.text }]}>Today&apos;s workout</Text>
      <ScrollView style={{ maxHeight: height * 0.55 }} contentContainerStyle={{ gap: space.sm }}>
        {active.workout.items.map((item, idx) => {
          const done = active.completedSets.filter((s) => s.slug === item.slug).length;
          return (
            <ExerciseRow
              key={`${item.slug}-${idx}`}
              index={idx + 1}
              name={item.name}
              poster={getExercise(item.slug)?.poster}
              meta={`${done}/${item.sets} sets · ${repsLabel(item.reps)}`}
              done={done >= item.sets}
              current={idx === active.exerciseIndex}
            />
          );
        })}
      </ScrollView>
      <Button label="Close" variant="secondary" onPress={onClose} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  stage: { backgroundColor: c.stage },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.base,
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
    paddingBottom: space.sm,
  },
  progress: { flexDirection: 'row', gap: 4 },
  progressSegment: { flex: 1, height: 4, borderRadius: 2 },
  workBody: { flex: 1, paddingHorizontal: space.lg, paddingTop: space.lg, gap: space.sm },
  numbers: { flexDirection: 'row', alignItems: 'flex-end', gap: space.lg },
  divider: { width: 1, alignSelf: 'stretch', marginVertical: space.sm },
  bigNumber: { fontFamily: families.display, fontSize: 104, lineHeight: 100, color: c.text, fontVariant: ['tabular-nums'] },
  bigNumberOf: { fontFamily: families.display, fontSize: 44, color: c.textFaint },
  workFooter: { paddingHorizontal: space.lg, paddingBottom: space.sm, gap: 2 },
  restBody: { alignItems: 'center', paddingHorizontal: space.lg, paddingTop: space.xl, paddingBottom: space.xl, gap: space.xl },
  restButtons: { flexDirection: 'row', gap: space.md, alignSelf: 'stretch' },
  upNext: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.base,
    backgroundColor: c.surface,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    padding: space.md,
  },
  upNextPoster: { width: 96, height: 96, borderRadius: radius.md, backgroundColor: c.stage },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingHorizontal: space.lg,
    paddingBottom: space.base,
  },
  grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: c.border, marginTop: space.sm },
});
