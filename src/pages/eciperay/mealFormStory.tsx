import { useState } from "react";

/** Step navigation for the cooking-mode stories (#979 final tranche): the index state with clamped prev/next handlers. */
export function useStepNavigation(
  stepCount: number,
  initialStep = 0,
): {
  stepIndex: number;
  setStepIndex: (update: (current: number) => number) => void;
  onPrev: () => void;
  onNext: () => void;
} {
  const [stepIndex, setStepIndex] = useState(initialStep);
  return {
    stepIndex,
    setStepIndex: (update) => {
      setStepIndex(update);
    },
    onPrev: () => {
      setStepIndex((current) => Math.max(0, current - 1));
    },
    onNext: () => {
      setStepIndex((current) => Math.min(stepCount - 1, current + 1));
    },
  };
}
