import { router } from 'expo-router';

import { StepFrame, useDraft } from '@/screens/onboarding-draft';
import { ExperienceOptions } from '@/screens/profile-questions';

export default function ExperienceStep() {
  const { draft, update } = useDraft();
  return (
    <StepFrame
      step={2}
      title="How experienced are you?"
      subtitle="We'll match exercises and volume to you."
      canContinue={Boolean(draft.experience)}
      onContinue={() => router.push('/onboarding/equipment')}>
      <ExperienceOptions value={draft.experience} onChange={(experience) => update({ experience })} />
    </StepFrame>
  );
}
