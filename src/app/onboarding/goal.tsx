import { router } from 'expo-router';

import { StepFrame, useDraft } from '@/screens/onboarding-draft';
import { GoalOptions } from '@/screens/profile-questions';

export default function GoalStep() {
  const { draft, update } = useDraft();
  return (
    <StepFrame
      step={1}
      title="What's your goal?"
      subtitle="This sets your sets, reps and rest."
      canContinue={Boolean(draft.goal)}
      onContinue={() => router.push('/onboarding/experience')}>
      <GoalOptions value={draft.goal} onChange={(goal) => update({ goal })} />
    </StepFrame>
  );
}
