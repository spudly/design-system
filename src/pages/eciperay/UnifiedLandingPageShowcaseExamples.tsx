import { useState } from "react";
import type { FC } from "react";

import { Tabs } from "../../widgets/actions/Tabs.js";
import { Text } from "../../widgets/data/Text.js";
import { Card } from "../../widgets/layout/Card.js";

import type { UnifiedLandingPageFeatureExample } from "./UnifiedLandingPageTypes.js";

export type UnifiedLandingPageShowcaseExamplesProps = {
  title?: string;
  featureTitle: string;
  examples: UnifiedLandingPageFeatureExample[];
};

/**
 * The usage examples of one UnifiedLandingPage showcase
 * (#1002 rework, Stephen 2026-12-04), split into its own
 * module so every landing module exports exactly one React
 * component named after the module (Stephen's 2026-12-04
 * review of #1006). Examples render through the DS Tabs
 * (button variant): one tab per example, the active
 * example's prompt — in the user's own words, the way they
 * would actually ask — and its result in a muted panel
 * under the tab list. Internal composition only — never
 * exported from the package.
 */
export const UnifiedLandingPageShowcaseExamples: FC<UnifiedLandingPageShowcaseExamplesProps> = ({
  title,
  featureTitle,
  examples,
}) => {
  const [tab, setTab] = useState("0");
  const active = examples[Number(tab)] ?? examples[0];
  if (!active) return null;
  return (
    <>
      {title ? <Text variant="label">{title}</Text> : null}
      <Tabs
        label={title ?? featureTitle}
        tabs={examples.map((example, index) => ({
          value: String(index),
          label: example.label,
        }))}
        value={tab}
        onValueChange={setTab}
      />
      <Card variant="muted">
        <Text>{active.prompt}</Text>
        {active.result ? <Text color="$textMuted">{active.result}</Text> : null}
      </Card>
    </>
  );
};
