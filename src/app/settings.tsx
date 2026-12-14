import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { exercises, library } from '@/catalog';
import { Button, SectionTitle } from '@/components/ui';
import { availableCount, EquipmentPicker, ExperienceOptions, GoalOptions, LengthOptions } from '@/screens/profile-questions';
import { useStore } from '@/storage/store';
import type { Experience, Goal, WorkoutMinutes } from '@/storage/types';
import { font, radius, space, useColors } from '@/theme';

function confirm(title: string, message: string, action: string, onConfirm: () => void) {
  if (Platform.OS === 'web') {
    if (globalThis.confirm?.(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: action, style: 'destructive', onPress: onConfirm },
  ]);
}

export default function Settings() {
  const c = useColors();
  const { profile, active, saveProfile, resetAll } = useStore();
  const [goal, setGoal] = useState<Goal | undefined>(profile?.goal);
  const [experience, setExperience] = useState<Experience | undefined>(profile?.experience);
  const [equipment, setEquipment] = useState<string[]>(profile?.equipment ?? ['Bodyweight']);
  const [minutes, setMinutes] = useState<WorkoutMinutes | undefined>(profile?.workoutMinutes);

  if (!profile) return null;

  const changed =
    goal !== profile.goal ||
    experience !== profile.experience ||
    minutes !== profile.workoutMinutes ||
    [...equipment].sort().join('|') !== [...profile.equipment].sort().join('|');
  const valid = Boolean(goal && experience && minutes) && availableCount(equipment) > 0;

  const save = () => {
    if (!goal || !experience || !minutes) return;
    saveProfile({ goal, experience, equipment, workoutMinutes: minutes });
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <ScrollView style={{ backgroundColor: c.background }} contentContainerStyle={styles.content}>
      {active ? (
        <Text style={[font.small, { color: c.warning }]}>
          A workout is in progress. Changes apply from your next workout.
        </Text>
      ) : (
        <Text style={[font.small, { color: c.textMuted }]}>Saving regenerates today&apos;s workout.</Text>
      )}

      <View>
        <SectionTitle>Goal</SectionTitle>
        <GoalOptions value={goal} onChange={setGoal} />
      </View>
      <View>
        <SectionTitle>Experience</SectionTitle>
        <ExperienceOptions value={experience} onChange={setExperience} />
      </View>
      <View>
        <SectionTitle>Equipment</SectionTitle>
        <EquipmentPicker value={equipment} onChange={setEquipment} />
      </View>
      <View>
        <SectionTitle>Workout length</SectionTitle>
        <LengthOptions value={minutes} onChange={setMinutes} />
      </View>

      <Button label="Save changes" large onPress={save} disabled={!changed || !valid} />

      <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
        <SectionTitle>Exercise library</SectionTitle>
        <Text style={[font.body, { color: c.text }]}>
          {exercises.length} exercises from MoveKit ({library.account === 'sample' ? 'free sample' : 'licensed library'})
        </Text>
        {library.importedAt ? (
          <Text style={[font.small, { color: c.textMuted }]}>
            Imported {new Date(library.importedAt).toLocaleDateString()}
          </Text>
        ) : null}
        {__DEV__ && library.account === 'sample' ? (
          <Text style={[font.small, { color: c.textMuted }]}>
            Developer note: add MOVEKIT_API_KEY to .env.local and run npm run import to bring in your full library.
          </Text>
        ) : null}
      </View>

      <Button
        label="Reset all data"
        variant="danger"
        onPress={() =>
          confirm(
            'Reset all data?',
            'This deletes your answers and your whole workout history from this phone. It cannot be undone.',
            'Reset',
            () => {
              resetAll();
            },
          )
        }
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: space.lg, gap: space.xl, paddingBottom: space.xxl * 2 },
  card: { borderWidth: 1, borderRadius: radius.lg, borderCurve: 'continuous', padding: space.lg, gap: space.xs },
});
