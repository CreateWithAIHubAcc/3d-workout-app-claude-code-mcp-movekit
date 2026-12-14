import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Celebration } from '@/components/celebration';
import { FadeIn } from '@/components/fade-in';
import { Icon } from '@/components/icons';
import { Button } from '@/components/ui';
import { weeklyStreak } from '@/history/stats';
import { useStore } from '@/storage/store';
import { colors as c, font, radius, space } from '@/theme';
import { formatDuration } from '@/utils/dates';

/** Celebration after a workout. The session is already saved to history when this opens. */
export default function Summary() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { history } = useStore();
  const log = history.find((l) => l.id === id);
  const streak = weeklyStreak(history);
  const exercisesDone = log ? new Set(log.completedSets.map((s) => s.slug)).size : 0;
  const complete = Boolean(log && !log.endedEarly);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.background }}>
      <View style={styles.body}>
        <Celebration burst={complete} />
        <FadeIn delay={500} style={{ gap: space.sm }}>
          <Text style={[font.label, { color: c.accent, textAlign: 'center', letterSpacing: 3 }]}>
            {complete ? 'Workout complete' : 'Workout saved'}
          </Text>
          <Text style={[font.title, styles.headline]} accessibilityRole="header">
            {complete ? 'Strong work.' : 'Every set counts.'}
          </Text>
        </FadeIn>
        {log ? (
          <FadeIn delay={700} style={{ gap: space.lg }}>
            <View style={styles.stats}>
              <Stat value={formatDuration(log.durationSeconds)} label="Time" />
              <View style={[styles.rule, { backgroundColor: c.border }]} />
              <Stat value={String(exercisesDone)} label="Exercises" />
              <View style={[styles.rule, { backgroundColor: c.border }]} />
              <Stat value={String(log.completedSets.length)} label="Sets" />
            </View>
            {streak > 0 ? (
              <View style={styles.streak}>
                <Icon name="flame" size={18} color={c.accent} filled />
                <Text style={[font.bodyStrong, { color: c.text }]}>
                  {streak === 1 ? '1-week streak' : `${streak}-week streak`}
                </Text>
              </View>
            ) : null}
          </FadeIn>
        ) : null}
      </View>
      <View style={styles.footer}>
        <Button label="Done" large onPress={() => router.replace('/')} />
      </View>
    </SafeAreaView>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: space.xs }}>
      <Text style={[font.display, { color: c.text, fontSize: 44, lineHeight: 46 }]} adjustsFontSizeToFit numberOfLines={1}>
        {value}
      </Text>
      <Text style={[font.label, { color: c.textMuted, fontSize: 11 }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, justifyContent: 'center', paddingHorizontal: space.lg, gap: space.xxl },
  headline: { color: c.text, textAlign: 'center', fontSize: 52, lineHeight: 52 },
  stats: { flexDirection: 'row', alignItems: 'center' },
  rule: { width: 1, height: 44 },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    alignSelf: 'center',
    backgroundColor: c.accentSoft,
    borderRadius: radius.pill,
    paddingHorizontal: space.base,
    paddingVertical: space.sm,
  },
  footer: { paddingHorizontal: space.lg, paddingBottom: space.base },
});
