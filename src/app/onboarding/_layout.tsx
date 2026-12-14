import { Stack } from 'expo-router';

import { DraftProvider } from '@/screens/onboarding-draft';
import { useColors } from '@/theme';

export default function OnboardingLayout() {
  const c = useColors();
  return (
    <DraftProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.background } }} />
    </DraftProvider>
  );
}
