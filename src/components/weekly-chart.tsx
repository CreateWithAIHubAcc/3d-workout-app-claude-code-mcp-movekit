import { StyleSheet, Text, View } from 'react-native';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';

import type { WeekBucket } from '@/history/stats';
import { colors as c, families } from '@/theme';

const HEIGHT = 124;
const VALUE_SPACE = 16;

/** "Nov 16" → { month: "Nov", day: "16" }. */
function splitLabel(label: string) {
  const [month = '', day = label] = label.split(' ');
  return { month, day };
}

/** Workouts per week, last 8 weeks; the current week is highlighted. */
export function WeeklyChart({ buckets, width }: { buckets: WeekBucket[]; width: number }) {
  const max = Math.max(1, ...buckets.map((b) => b.count));
  const slot = width / buckets.length;
  const barWidth = Math.min(28, slot * 0.6);
  const plot = HEIGHT - VALUE_SPACE;
  const summary = buckets.map((b) => `${b.label}: ${b.count}`).join(', ');

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`Workouts per week. ${summary}`}>
      <Svg width={width} height={HEIGHT}>
        {buckets.map((b, i) => {
          const h = b.count === 0 ? 3 : Math.max(6, (b.count / max) * plot);
          const x = i * slot + (slot - barWidth) / 2;
          const y = VALUE_SPACE + plot - h;
          return (
            <Rect
              key={b.key}
              x={x}
              y={y}
              width={barWidth}
              height={h}
              rx={Math.min(6, barWidth / 2)}
              fill={b.isCurrent ? c.accent : b.count ? c.textMuted : c.surfaceAlt}
            />
          );
        })}
        {buckets.map((b, i) =>
          b.count ? (
            <SvgText
              key={`v-${b.key}`}
              x={i * slot + slot / 2}
              y={VALUE_SPACE + plot - Math.max(6, (b.count / max) * plot) - 4}
              fontSize={15}
              fontFamily={families.display}
              fill={b.isCurrent ? c.accent : c.text}
              textAnchor="middle">
              {String(b.count)}
            </SvgText>
          ) : null,
        )}
      </Svg>
      <View style={[styles.labels, { width }]}>
        {buckets.map((b, i) => {
          // Week-start day on top; the month only where it changes, so labels never collide.
          const { month, day } = splitLabel(b.label);
          const showMonth = i === 0 || splitLabel(buckets[i - 1].label).month !== month;
          const color = b.isCurrent ? c.accent : c.textMuted;
          return (
            <View key={b.key} style={{ width: slot, alignItems: 'center' }}>
              <Text style={[styles.day, { color }]} numberOfLines={1}>
                {b.isCurrent ? 'Now' : day}
              </Text>
              <Text style={[styles.month, { color: b.isCurrent ? c.accent : c.textFaint }]} numberOfLines={1}>
                {b.isCurrent ? 'Week' : showMonth ? month : ' '}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  labels: { flexDirection: 'row', marginTop: 8 },
  day: { fontFamily: families.displayBold, fontSize: 15, lineHeight: 17, textTransform: 'uppercase' },
  month: { fontSize: 9, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase' },
});
