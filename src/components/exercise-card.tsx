import { Image } from 'expo-image';
import { router } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { equipmentLabel, type Exercise } from '@/catalog';
import { Icon } from '@/components/icons';
import { colors as c, families, font, radius, space } from '@/theme';

/**
 * Library grid card: poster only, never video, so scrolling stays smooth.
 * The poster is cropped to 4:3 around the centred figure, on the stage colour.
 */
export const ExerciseCard = memo(function ExerciseCard({ exercise }: { exercise: Exercise }) {
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/exercise/[slug]', params: { slug: exercise.slug } })}
      accessibilityRole="link"
      accessibilityLabel={`${exercise.name}, ${exercise.primaryMuscles.join(' and ')}, ${equipmentLabel(exercise)}`}
      style={({ pressed }) => [styles.card, { opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
      {/* Lazy by construction: the list only mounts cards near the viewport. recyclingKey
          stops a recycled cell flashing the previous poster; native decoding downsamples
          the 1936 px poster to the card size; posters stay cached for fast scroll-back. */}
      <Image
        source={exercise.poster}
        recyclingKey={exercise.slug}
        style={styles.poster}
        contentFit="cover"
        cachePolicy="memory-disk"
        priority="low"
        transition={120}
      />
      <View style={styles.body}>
        <Text style={[styles.name, { color: c.text }]} numberOfLines={2}>
          {exercise.name}
        </Text>
        <Text style={[font.small, { color: c.accent }]} numberOfLines={1}>
          {exercise.primaryMuscles.join(' · ')}
        </Text>
        <Text style={[font.small, { color: c.textMuted }]} numberOfLines={1}>
          {equipmentLabel(exercise)}
        </Text>
      </View>
    </Pressable>
  );
});

/** Row used on Today, in history and the player's workout list. */
export function ExerciseRow({
  name,
  poster,
  detail,
  meta,
  done,
  index,
  current,
}: {
  name: string;
  poster?: number;
  detail?: string;
  meta?: string;
  done?: boolean;
  /** 1-based position, shown as a big number on the left. */
  index?: number;
  current?: boolean;
}) {
  return (
    <View style={[styles.row, { borderColor: current ? c.accent : c.border }]}>
      {index !== undefined ? (
        <Text style={[styles.index, { color: done ? c.success : current ? c.accent : c.textFaint }]}>
          {String(index).padStart(2, '0')}
        </Text>
      ) : null}
      <View>
        {poster ? (
          <Image source={poster} style={styles.thumb} contentFit="cover" cachePolicy="memory-disk" transition={120} />
        ) : (
          <View style={[styles.thumb, { backgroundColor: c.surfaceAlt }]} accessibilityLabel="No image" />
        )}
        {done ? (
          <View style={styles.doneBadge} accessibilityLabel="Done">
            <Icon name="check" size={12} color={c.accentText} strokeWidth={3.5} />
          </View>
        ) : null}
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={[font.bodyStrong, { color: c.text }]} numberOfLines={2}>
          {name}
        </Text>
        {detail ? (
          <Text style={[font.small, { color: c.textMuted }]} numberOfLines={1}>
            {detail}
          </Text>
        ) : null}
        {meta ? <Text style={[font.small, font.number, { color: c.textMuted, fontWeight: '700' }]}>{meta}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    backgroundColor: c.surface,
    overflow: 'hidden',
  },
  poster: { width: '100%', aspectRatio: 4 / 3, backgroundColor: c.stage },
  body: { padding: space.md, gap: 3 },
  name: { fontSize: 15, lineHeight: 19, fontWeight: '700', minHeight: 38 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    padding: space.sm,
    paddingRight: space.base,
    minHeight: 88,
  },
  index: { fontFamily: families.display, fontSize: 22, width: 28, textAlign: 'center', marginLeft: space.xs },
  thumb: { width: 72, height: 72, borderRadius: radius.sm, borderCurve: 'continuous', backgroundColor: c.stage },
  doneBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: c.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
