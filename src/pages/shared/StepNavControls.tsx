import { PrevNextNav } from "../../widgets/actions/PrevNextNav.js";
import { StepDots } from "../../widgets/data/StepDots.js";

/**
 * StepNavControls (#587 phase 3 tranche 5): the step-navigation
 * children both cooking-mode pages render inside their StepOverlay —
 * the progress dots over the prev/next bar. CookingModePage and
 * MealCookingModePage carried identical copies; they now share this
 * one internal composition so the dots, the labels, and the
 * first-step / last-step disabling cannot drift apart. Internal to
 * the pages layer — not exported from the pages barrel.
 */
export function StepNavControls(props: {
  /** The total number of steps; the progress dots render one per step. */
  count: number;
  /** The index of the current step; its dot renders active, and the first-step / last-step disabling derives from it. */
  activeIndex: number;
  /** Moves to the previous step; the control is disabled on the first step. */
  onPrev: () => void;
  /** Moves to the next step; the control is disabled on the last step. */
  onNext: () => void;
}) {
  return (
    <>
      <StepDots count={props.count} activeIndex={props.activeIndex} />
      <PrevNextNav
        {...(props.activeIndex === 0 ? {} : { onBack: props.onPrev })}
        onNext={props.onNext}
        backLabel="← Back"
        nextLabel="Next →"
        nextDisabled={props.activeIndex >= props.count - 1}
      />
    </>
  );
}
