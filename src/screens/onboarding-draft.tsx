import { router } from 'expo-router';
import { createContext, useContext, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui';
import type { Experience, Goal, WorkoutMinutes } from '@/storage/types';
import { colors as c, font, radius, space } from '@/theme';

export interface Draft {
  goal?: Goal;
  experience?: Experience;
  equipment: string[];
  workoutMinutes?: WorkoutMinutes;
}

const DraftContext = createContext<{ draft: Draft; update: (patch: Partial<Draft>) => void } | null>(null);

export function DraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<Draft>({ equipment: ['Bodyweight'] });
  return (
    <DraftContext.Provider value={{ draft, update: (patch) => setDraft((d) => ({ ...d, ...patch })) }}>
      {children}
    </DraftContext.Provider>
  );
}

export function useDraft() {
  const ctx = useContext(DraftContext);
  if (!ctx) throw new Error('useDraft must be used inside <DraftProvider>');
  return ctx;
}

/** Shared frame for one onboarding step: progress bar, question, options, Back / Continue. */
export function StepFrame({
  step,
  title,
  subtitle,
  children,
  canContinue,
  onContinue,
  continueLabel = 'Continue',
}: {
  step: number;
  title: string;
  subtitle?: string;
  children: ReactNode;
  canContinue: boolean;
  onContinue: () => void;
  continueLabel?: string;
}) {
  const total = 4;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.background }} edges={['top', 'bottom']}>
      <View style={styles.top}>
        <View
          style={styles.segments}
          accessibilityRole="progressbar"
          accessibilityLabel={`Step ${step} of ${total}`}
          accessibilityValue={{ min: 0, max: total, now: step }}>
          {Array.from({ length: total }, (_, i) => (
            <View key={i} style={[styles.segment, { backgroundColor: i < step ? c.accent : c.surfaceAlt }]} />
          ))}
        </View>
        <Text style={[font.label, { color: c.textMuted }]}>
          Step {step} / {total}
        </Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[font.title, { color: c.text }]} accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? <Text style={[font.body, { color: c.textMuted }]}>{subtitle}</Text> : null}
        <View style={{ marginTop: space.lg }}>{children}</View>
      </ScrollView>
      <View style={styles.footer}>
        <Button label="Back" variant="secondary" onPress={() => router.back()} style={{ flex: 1 }} />
        <Button label={continueLabel} onPress={onContinue} disabled={!canContinue} style={{ flex: 2 }} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: space.lg, paddingTop: space.md, gap: space.md },
  segments: { flexDirection: 'row', gap: space.xs },
  segment: { flex: 1, height: 4, borderRadius: radius.pill },
  content: { paddingHorizontal: space.lg, paddingTop: space.xl, gap: space.sm, paddingBottom: space.xxl },
  footer: { flexDirection: 'row', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.base },
});
