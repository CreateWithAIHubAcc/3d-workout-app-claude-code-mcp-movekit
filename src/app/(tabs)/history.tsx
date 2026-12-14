import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from '@/components/icons';
import { Badge, ScreenTitle, SectionTitle, StatTile } from '@/components/ui';
import { WeeklyChart } from '@/components/weekly-chart';
import { historyStats } from '@/history/stats';
import { useStore } from '@/storage/store';
import { colors as c, font, radius, space, tabTopInset } from '@/theme';
import { formatDuration } from '@/utils/dates';

export default function History() {
  const { history } = useStore();
  const stats = historyStats(history);
  const [chartWidth, setChartWidth] = useState(0);

  const header = (
    <View style={{ gap: space.lg, marginBottom: space.lg }}>
      <ScreenTitle overline="Your training" title="History" />
      <View style={styles.stats}>
        <StatTile value={stats.totalSessions} label="Sessions" />
        <StatTile value={`${stats.streak} wk`} label="Streak" accent={stats.streak > 0} />
        <StatTile value={stats.thisWeek} label="This week" />
      </View>
      <View
        style={[styles.chartCard, { backgroundColor: c.surface, borderColor: c.border }]}
        onLayout={(e) => setChartWidth(e.nativeEvent.layout.width - space.lg * 2)}>
        <SectionTitle>Workouts per week</SectionTitle>
        {chartWidth > 0 ? <WeeklyChart buckets={stats.buckets} width={chartWidth} /> : <View style={{ height: 140 }} />}
      </View>
      {history.length ? <SectionTitle>Past workouts</SectionTitle> : null}
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.background }} edges={['top']}>
      <FlatList
        data={history}
        keyExtractor={(l) => l.id}
        ListHeaderComponent={header}
        contentContainerStyle={[styles.content, { paddingTop: space.lg + tabTopInset }]}
        ItemSeparatorComponent={() => <View style={{ height: space.sm }} />}
        renderItem={({ item }) => {
          const exerciseCount = new Set(item.completedSets.map((s) => s.slug)).size;
          const day = new Date(item.finishedAt);
          return (
            <Pressable
                onPress={() => router.push({ pathname: '/history/[id]', params: { id: item.id } })}
                accessibilityRole="link"
                style={({ pressed }) => [
                  styles.row,
                  { backgroundColor: c.surface, borderColor: c.border, opacity: pressed ? 0.85 : 1 },
                ]}>
                <View style={[styles.date, { backgroundColor: c.surfaceAlt }]}>
                  <Text style={[font.stat, { color: c.text, fontSize: 28, lineHeight: 30 }]}>{day.getDate()}</Text>
                  <Text style={[font.label, { color: c.textMuted, fontSize: 10 }]}>
                    {day.toLocaleDateString(undefined, { month: 'short' })}
                  </Text>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[font.label, { color: c.textMuted, fontSize: 11 }]}>
                    {day.toLocaleDateString(undefined, { weekday: 'long' })}
                  </Text>
                  <Text style={[font.bodyStrong, { color: c.text }]}>{item.workout.title}</Text>
                  <Text style={[font.small, { color: c.textMuted }]}>
                    {formatDuration(item.durationSeconds)} · {exerciseCount} exercise{exerciseCount === 1 ? '' : 's'} ·{' '}
                    {item.completedSets.length} sets
                  </Text>
                </View>
                {item.endedEarly ? <Badge label="Ended early" /> : <Badge label="Complete" tone="success" />}
              </Pressable>
          );
        }}
        ListEmptyComponent={
          <View style={[styles.empty, { borderColor: c.border }]}>
            <Icon name="clock" size={32} color={c.textFaint} />
            <Text style={[font.heading, { color: c.text }]}>No workouts yet</Text>
            <Text style={[font.body, { color: c.textMuted, textAlign: 'center' }]}>
              Your first one is on the Today tab.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.lg, paddingBottom: space.xxl },
  stats: { flexDirection: 'row', gap: space.sm },
  chartCard: { borderWidth: 1, borderRadius: radius.lg, borderCurve: 'continuous', padding: space.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    borderWidth: 1,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    padding: space.md,
  },
  date: { width: 56, height: 56, borderRadius: radius.sm, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  empty: {
    alignItems: 'center',
    gap: space.sm,
    padding: space.xl,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: radius.lg,
  },
});
