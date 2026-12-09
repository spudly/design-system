import { useState } from "react";
import type { FC } from "react";

import { Text } from "../../widgets/data/Text.js";
import { Switch } from "../../widgets/form/Switch.js";

import type { UnifiedLandingPageFeatureComparison } from "./UnifiedLandingPageTypes.js";

export type UnifiedLandingPageShowcaseComparisonProps = {
  /** The before/after material to render: the switch's
   * label plus the before and after label/text pairs the
   * switch toggles between. */
  comparison: UnifiedLandingPageFeatureComparison;
};

/**
 * The before/after comparison of one UnifiedLandingPage
 * showcase (#1002 rework, Stephen 2026-12-04), split into
 * its own module so every landing module exports exactly
 * one React component named after the module (Stephen's
 * 2026-12-04 review of #1006). The comparison renders
 * through the DS Switch: off shows the "before" text, on
 * shows the "after" text (Tweak's original vs. tweaked
 * recipe is the canonical case). Internal composition
 * only — never exported from the package.
 */
export const UnifiedLandingPageShowcaseComparison: FC<UnifiedLandingPageShowcaseComparisonProps> = ({
  comparison,
}) => {
  const [showAfter, setShowAfter] = useState(false);
  return (
    <>
      <Switch label={comparison.toggleLabel} checked={showAfter} onCheckedChange={setShowAfter} />
      <Text variant="label">{showAfter ? comparison.afterLabel : comparison.beforeLabel}</Text>
      <Text color="$textMuted">{showAfter ? comparison.afterText : comparison.beforeText}</Text>
    </>
  );
};
