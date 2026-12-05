import type { ReactNode } from "react";
import { XStack, YStack } from "tamagui";

import { tokens } from "../../tokens/index.js";

/**
 * The step-progress dots the StepOverlay stories render
 * (#979 final tranche): one dot per step, the current step
 * at full opacity — shared by the StepOverlay and
 * OverlaysComposite stories so they cannot drift.
 */
export function StepDots({
  steps,
  stepIndex,
}: {
  steps: readonly string[];
  stepIndex: number;
}): ReactNode {
  return (
    <XStack gap={tokens.spacing[2]} justifyContent="center" paddingBlockEnd="$6">
      {steps.map((step, index) => (
        <YStack
          key={step}
          width={tokens.spacing[2]}
          height={tokens.spacing[2]}
          borderRadius={tokens.radii.full}
          backgroundColor="$surface"
          opacity={index === stepIndex ? 1 : 0.35}
        />
      ))}
    </XStack>
  );
}
