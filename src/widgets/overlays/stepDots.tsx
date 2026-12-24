import type { ReactNode } from "react";
import { XStack, YStack } from "tamagui";

import { tokens } from "../../tokens/tokens.js";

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
  /** The step names, one dot per entry; only their count and order are rendered. */
  steps: readonly string[];
  /** Zero-based index of the current step; its dot renders at full opacity and the rest dimmed. */
  stepIndex: number;
}): ReactNode {
  return (
    // eslint-disable-next-line design-system/no-direct-stacks -- story-only progress dots; a centered row of fixed-size dots, not a shipped layout composition
    <XStack gap={tokens.spacing[2]} justifyContent="center" paddingBlockEnd="$6">
      {steps.map((step, index) => (
        // eslint-disable-next-line design-system/no-direct-stacks -- story-only dot; a fixed-size circle, not a layout stack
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
