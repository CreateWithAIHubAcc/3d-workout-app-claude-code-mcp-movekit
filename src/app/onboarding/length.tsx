import { StepFrame, useDraft } from '@/screens/onboarding-draft';
import { LengthOptions } from '@/screens/profile-questions';
import { useStore } from '@/storage/store';

export default function LengthStep() {
  const { draft, update } = useDraft();
  const { saveProfile } = useStore();
  const complete = Boolean(draft.goal && draft.experience && draft.workoutMinutes);
  return (
    <StepFrame
      step={4}
      title="How long do you want to train?"
      subtitle="Including rest between sets."
      canContinue={complete}
      continueLabel="Build my workout"
      onContinue={() => {
        if (!draft.goal || !draft.experience || !draft.workoutMinutes) return;
        // Saving the profile flips the root guard, which takes the user to the tabs.
        saveProfile({
          goal: draft.goal,
          experience: draft.experience,
          equipment: draft.equipment,
          workoutMinutes: draft.workoutMinutes,
        });
      }}>
      <LengthOptions value={draft.workoutMinutes} onChange={(workoutMinutes) => update({ workoutMinutes })} />
    </StepFrame>
  );
}
