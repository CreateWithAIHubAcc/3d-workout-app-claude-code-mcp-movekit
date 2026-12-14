import { Stack, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { equipmentLabel, getExercise } from '@/catalog';
import { ExerciseVideo } from '@/components/exercise-video';
import { Icon } from '@/components/icons';
import { Badge, Card, MuscleTag, SectionTitle } from '@/components/ui';
import { colors as c, families, font, radius, space } from '@/theme';

export default function ExerciseDetail() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { height } = useWindowDimensions();
  const exercise = slug ? getExercise(slug) : undefined;

  if (!exercise) {
    return (
      <View style={[styles.missing, { backgroundColor: c.background }]}>
        <Stack.Screen options={{ title: 'Not found', headerStyle: { backgroundColor: c.background }, headerTintColor: c.text }} />
        <Text style={[font.body, { color: c.textMuted }]}>This exercise isn&apos;t in your imported library.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: c.background }} contentContainerStyle={{ paddingBottom: space.xxl * 2 }}>
      {/* The header shares the stage colour, so the stage runs from the top of the screen. */}
      <StatusBar style="dark" />
      <Stack.Screen options={{ title: '' }} />

      {/* Hero: the animation on a seamless stage, most of the first screen. */}
      <View style={{ height: Math.max(320, height * 0.56) }}>
        <ExerciseVideo exercise={exercise} fill rounded={false} zoom={1.2} />
      </View>

      <View style={styles.content}>
        <View style={{ gap: space.md }}>
          <View style={styles.row}>
            <Badge label={exercise.difficulty} tone="accent" />
            <Text style={[font.label, { color: c.textMuted }]}>{equipmentLabel(exercise)}</Text>
          </View>
          <Text style={[font.title, { color: c.text }]} accessibilityRole="header">
            {exercise.name}
          </Text>
          {exercise.description ? <Text style={[font.body, { color: c.textMuted }]}>{exercise.description}</Text> : null}
        </View>

        <View>
          <SectionTitle>Muscles worked</SectionTitle>
          <View style={styles.tags}>
            {exercise.primaryMuscles.map((m) => (
              <MuscleTag key={`p-${m}`} label={m} primary />
            ))}
            {exercise.secondaryMuscles.map((m) => (
              <MuscleTag key={`s-${m}`} label={m} primary={false} />
            ))}
          </View>
          <Text style={[font.small, { color: c.textFaint, marginTop: space.sm }]}>
            Solid: primary{exercise.secondaryMuscles.length ? ' · Outlined: secondary' : ''}
          </Text>
        </View>

        {exercise.instructions.length ? (
          <View>
            <SectionTitle>How to do it</SectionTitle>
            <View style={{ gap: space.base }}>
              {exercise.instructions.map((step, i) => (
                <View key={i} style={styles.step}>
                  <Text style={styles.stepNumber} accessibilityLabel={`Step ${i + 1}`}>
                    {String(i + 1).padStart(2, '0')}
                  </Text>
                  <Text style={[font.body, { color: c.text, flex: 1 }]}>{step}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {exercise.commonMistakes.length ? (
          <View>
            <SectionTitle>Common mistakes</SectionTitle>
            <Card style={{ gap: space.base }}>
              {exercise.commonMistakes.map((m, i) => (
                <View key={i} style={styles.mistake}>
                  <View style={styles.mistakeIcon} accessibilityLabel="Warning">
                    <Icon name="alert" size={16} color={c.warning} />
                  </View>
                  <Text style={[font.body, { color: c.text, flex: 1 }]}>{m}</Text>
                </View>
              ))}
            </Card>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: space.lg, paddingTop: space.xl, gap: space.xxl },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.xl },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  step: { flexDirection: 'row', gap: space.base, alignItems: 'flex-start' },
  stepNumber: { fontFamily: families.display, fontSize: 24, lineHeight: 24, color: c.accent, width: 30, marginTop: 1 },
  mistake: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  mistakeIcon: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    backgroundColor: c.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
