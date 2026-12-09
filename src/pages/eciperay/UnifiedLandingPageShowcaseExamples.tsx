import type { FC } from "react";

import { Text } from "../../widgets/data/Text.js";

import { UnifiedLandingPageExamplesCarousel } from "./UnifiedLandingPageExamplesCarousel.js";
import type { UnifiedLandingPageFeatureExample } from "./UnifiedLandingPageTypes.js";

export type UnifiedLandingPageShowcaseExamplesProps = {
  /** Heading rendered above the examples carousel; absent,
   * no heading renders and `featureTitle` names the
   * carousel instead. */
  title?: string;
  /** The owning feature's title: the carousel's fallback
   * accessible name when `title` is absent. */
  featureTitle: string;
  /** The examples to show in the carousel, one slide per
   * example; an empty list renders nothing at all. */
  examples: UnifiedLandingPageFeatureExample[];
};

/**
 * The usage examples of one UnifiedLandingPage showcase,
 * split into its own module so every landing module exports
 * exactly one React component named after the module.
 * Examples render through the showcase carousel (one slide
 * per example): the active example's prompt — in the user's
 * own words, the way they would actually ask — and its
 * result. Internal composition only — never exported from
 * the package.
 */
export const UnifiedLandingPageShowcaseExamples: FC<UnifiedLandingPageShowcaseExamplesProps> = ({
  title,
  featureTitle,
  examples,
}) => {
  if (examples.length === 0) return null;
  return (
    <>
      {title ? <Text variant="label">{title}</Text> : null}
      <UnifiedLandingPageExamplesCarousel label={title ?? featureTitle} examples={examples} />
    </>
  );
};
