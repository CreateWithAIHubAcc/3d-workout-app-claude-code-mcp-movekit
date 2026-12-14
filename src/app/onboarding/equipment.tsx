import { router } from 'expo-router';

import { StepFrame, useDraft } from '@/screens/onboarding-draft';
import { availableCount, EquipmentPicker } from '@/screens/profile-questions';

export default function EquipmentStep() {
  const { draft, update } = useDraft();
  return (
    <StepFrame
      step={3}
      title="What equipment do you have?"
      subtitle="Pick a preset, then fine-tune. Workouts only use what you have."
      canContinue={availableCount(draft.equipment) > 0}
      onContinue={() => router.push('/onboarding/length')}>
      <EquipmentPicker value={draft.equipment} onChange={(equipment) => update({ equipment })} />
    </StepFrame>
  );
}
