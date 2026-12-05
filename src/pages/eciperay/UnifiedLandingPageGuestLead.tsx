import type { FC } from "react";

import { Button } from "../../widgets/actions/Button.js";
import { StackedButtonRow } from "../../widgets/actions/StackedButtonRow.js";
import { Col } from "../../widgets/layout/Col.js";
import { Text } from "../../widgets/data/Text.js";

import type { UnifiedLandingPageProps } from "./UnifiedLandingPageTypes.js";

export type UnifiedLandingPageGuestLeadProps = Pick<
  UnifiedLandingPageProps,
  "heroTitle" | "heroSubtitle" | "signInCta" | "signUpCta"
>;

/**
 * The guest lead of UnifiedLandingPage (#1002) — the
 * LandingPage hero: title/subtitle plus the sign-in /
 * sign-up CTAs, real links via Button's href form (the
 * #171/#248 navigation rule). Split into its own module so
 * every landing module exports exactly one React component
 * named after the module (Stephen's 2026-12-04 review of
 * #1006). Internal composition only — never exported from
 * the package.
 */
export const UnifiedLandingPageGuestLead: FC<UnifiedLandingPageGuestLeadProps> = (props) => {
  return (
    <>
      <Col center gap="m">
        <Text variant="heading" textAlign="center">
          {props.heroTitle}
        </Text>
        <Text color="$textMuted" textAlign="center">
          {props.heroSubtitle}
        </Text>
      </Col>
      <StackedButtonRow>
        {props.signInCta ? (
          <Button href={props.signInCta.href} variant="primary">
            {props.signInCta.label}
          </Button>
        ) : null}
        {props.signUpCta ? (
          <Button href={props.signUpCta.href} variant="secondary">
            {props.signUpCta.label}
          </Button>
        ) : null}
      </StackedButtonRow>
    </>
  );
};
