import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { exercises } from '@/catalog';
import { ExerciseVideo } from '@/components/exercise-video';
import { Button } from '@/components/ui';
import { colors as c, font, space } from '@/theme';

export default function Welcome() {
  const hero = exercises.find((e) => e.slug === 'dumbbell-goblet-squat') ?? exercises[0];
  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      {/* The animation is the hero: a full-bleed stage across the top. */}
      <View style={styles.stage}>
        <SafeAreaView edges={['top']} style={{ flex: 1 }}>
          <Text style={[font.label, styles.brand]}>RepRoom</Text>
          <ExerciseVideo exercise={hero} fill rounded={false} />
        </SafeAreaView>
      </View>
      <SafeAreaView edges={['bottom']} style={styles.bottom}>
        <View style={{ gap: space.md }}>
          <Text style={[font.label, { color: c.accent }]}>Your 3D training partner</Text>
          <Text style={[font.title, styles.headline]} accessibilityRole="header">
            Know exactly what to do, every rep.
          </Text>
          <Text style={[font.body, { color: c.textMuted }]}>
            Tell us your goal and your equipment. RepRoom builds today&apos;s workout and shows every exercise as a 3D
            animation.
          </Text>
        </View>
        <Button label="Get started" icon="arrow-right" large onPress={() => router.push('/onboarding/goal')} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1.15, backgroundColor: c.stage },
  brand: { color: c.stageText, fontSize: 14, letterSpacing: 3, paddingHorizontal: space.lg, paddingTop: space.md },
  bottom: { flex: 1, paddingHorizontal: space.lg, paddingTop: space.xl, paddingBottom: space.lg, justifyContent: 'space-between' },
  headline: { color: c.text, fontSize: 48, lineHeight: 48 },
});
