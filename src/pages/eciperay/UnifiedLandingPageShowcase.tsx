import { useState } from "react";

import { Button } from "../../widgets/actions/Button.js";
import { Tabs } from "../../widgets/actions/Tabs.js";
import { Text } from "../../widgets/data/Text.js";
import { Thumbnail } from "../../widgets/data/Thumbnail.js";
import { Switch } from "../../widgets/form/Switch.js";
import { Card } from "../../widgets/layout/Card.js";

import type {
  UnifiedLandingPageFeature,
  UnifiedLandingPageFeatureComparison,
  UnifiedLandingPageFeatureExample,
} from "./UnifiedLandingPageTypes.js";

/**
 * One feature showcase of UnifiedLandingPage (#1002 rework,
 * Stephen 2026-12-04): the landing page is a marketing page,
 * not a feature index — each feature renders as a
 * photo-forward section with a full pitch (the description
 * plus the optional longer `detail`), concrete usage
 * examples, and its real entry point. Internal composition
 * only — never exported from the package.
 *
 * Interactivity (Stephen's direction: the page must not be
 * a static wall; the exact mechanics are the implementer's
 * call within DS patterns):
 * - Examples render through the DS Tabs (button variant):
 *   one tab per example, the active example's prompt — in
 *   the user's own words, the way they would actually ask —
 *   and its result in a muted panel under the tab list.
 * - A feature's before/after comparison renders through
 *   the DS Switch: off shows the "before" text, on shows
 *   the "after" text (Tweak's original vs. tweaked recipe
 *   is the canonical case).
 * Both controls are DS widgets with their own semantics;
 * this module holds only the selection state.
 */

function ExamplesBlock(props: {
  title?: string;
  featureTitle: string;
  examples: UnifiedLandingPageFeatureExample[];
}) {
  const [tab, setTab] = useState("0");
  const active = props.examples[Number(tab)] ?? props.examples[0];
  if (!active) return null;
  return (
    <>
      {props.title ? <Text variant="label">{props.title}</Text> : null}
      <Tabs
        label={props.title ?? props.featureTitle}
        tabs={props.examples.map((example, index) => ({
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
}

function ComparisonBlock(props: { comparison: UnifiedLandingPageFeatureComparison }) {
  const [showAfter, setShowAfter] = useState(false);
  const { comparison } = props;
  return (
    <>
      <Switch
        label={comparison.toggleLabel}
        checked={showAfter}
        onCheckedChange={setShowAfter}
      />
      <Text variant="label">{showAfter ? comparison.afterLabel : comparison.beforeLabel}</Text>
      <Text color="$textMuted">{showAfter ? comparison.afterText : comparison.beforeText}</Text>
    </>
  );
}

export function FeatureShowcase(props: { feature: UnifiedLandingPageFeature }) {
  const { feature } = props;
  return (
    <Card>
      {feature.imageUrl ? (
        <Thumbnail
          src={feature.imageUrl}
          variant="banner"
          {...(feature.imageAlt ? { accessibilityLabel: feature.imageAlt } : {})}
        />
      ) : null}
      <Text variant="subheading">{feature.title}</Text>
      <Text color="$textMuted">{feature.description}</Text>
      {feature.detail ? <Text color="$textMuted">{feature.detail}</Text> : null}
      {feature.examples && feature.examples.length > 0 ? (
        <ExamplesBlock
          {...(feature.examplesTitle ? { title: feature.examplesTitle } : {})}
          featureTitle={feature.title}
          examples={feature.examples}
        />
      ) : null}
      {feature.comparison ? <ComparisonBlock comparison={feature.comparison} /> : null}
      <Button href={feature.href} variant="secondary">
        {feature.ctaLabel}
      </Button>
    </Card>
  );
}
