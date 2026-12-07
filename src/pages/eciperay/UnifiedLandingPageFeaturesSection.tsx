import type { FC } from "react";

import { Col } from "../../widgets/layout/Col.js";
import { Text } from "../../widgets/data/Text.js";

import { UnifiedLandingPageShowcase } from "./UnifiedLandingPageShowcase.js";
import type { UnifiedLandingPageProps } from "./UnifiedLandingPageTypes.js";

export type UnifiedLandingPageFeaturesSectionProps = Pick<
  UnifiedLandingPageProps,
  "featuresTitle" | "features"
>;

/**
 * The feature showcases of UnifiedLandingPage (#1002):
 * the page's `features` array rendered in array order
 * (Stephen's 2026-12-04 review of #1006 — features arrive
 * as one array prop; there are no per-feature props to
 * enumerate). The showcases are photo-forward marketing
 * sections, not a card grid of one-liners (Stephen's
 * 2026-12-04 rework direction): they stack full-width, one
 * per feature, each rendered by UnifiedLandingPageShowcase
 * with its photo beside its copy, its full pitch, its
 * interactive examples, and its entry point. Showcase
 * images alternate sides down the page — left, right,
 * left — unless a feature sets its own `imageSide`.
 * Split into its own module so every landing module
 * exports exactly one React component named after the
 * module. Internal composition only — never exported from
 * the package.
 */
export const UnifiedLandingPageFeaturesSection: FC<UnifiedLandingPageFeaturesSectionProps> = (
  props,
) => {
  return (
    <>
      <Text variant="subheading">{props.featuresTitle}</Text>
      <Col gap="xl">
        {props.features.map((feature, index) => (
          <UnifiedLandingPageShowcase
            key={feature.title}
            feature={feature}
            imageSide={index % 2 === 0 ? "left" : "right"}
          />
        ))}
      </Col>
    </>
  );
};
