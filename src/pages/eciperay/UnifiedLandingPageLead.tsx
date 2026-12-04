import { Button } from "../../widgets/actions/Button.js";
import { StackedButtonRow } from "../../widgets/actions/StackedButtonRow.js";
import { CenteredText } from "../../widgets/content/CenteredText.js";
import { LoadingScope } from "../../contexts/LoadingScope.js";
import { LoadingCardRow } from "../../widgets/feedback/LoadingCardRow.js";
import { Col } from "../../widgets/layout/Col.js";
import { Text } from "../../widgets/data/Text.js";
import { RatingForm } from "../../widgets/form/RatingForm.js";
import { RecipeRow } from "../shared/recipeRow.js";

import type { UnifiedLandingPageProps } from "./UnifiedLandingPageTypes.js";

/**
 * The auth-variant leads for UnifiedLandingPage (#1002),
 * split out so each module stays under the max-lines limit.
 * Internal compositions only — never exported from the
 * package; the page module composes them.
 */

export const LOADING_ROW_KEYS = ["loading-1", "loading-2", "loading-3"] as const;

type GuestLeadProps = Pick<
  UnifiedLandingPageProps,
  "heroTitle" | "heroSubtitle" | "signInCta" | "signUpCta"
>;

export function GuestLead(props: GuestLeadProps) {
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
}

type SignedInLeadProps = Pick<
  UnifiedLandingPageProps,
  | "title"
  | "subtitle"
  | "todaysMealPlanTitle"
  | "todaysMealPlan"
  | "recentTitle"
  | "recentRecipes"
  | "recentEmptyMessage"
  | "onLogCookPress"
  | "cookLogForm"
  | "loadingRecent"
>;

export function SignedInLead(props: SignedInLeadProps) {
  return (
    <>
      <Text variant="heading">{props.title}</Text>
      {props.subtitle ? <CenteredText muted>{props.subtitle}</CenteredText> : null}
      {props.todaysMealPlan ? (
        <>
          <Text variant="subheading">{props.todaysMealPlanTitle}</Text>
          <Text color="$textMuted">{props.todaysMealPlan.planTitle}</Text>
          <Col>
            {props.todaysMealPlan.entries.map((entry) => (
              <RecipeRow
                key={entry.id}
                item={{
                  id: entry.id,
                  href: entry.href,
                  title: entry.title,
                  ...(entry.subtitle ? { subtitle: entry.subtitle } : {}),
                  canLogCook: false,
                }}
              />
            ))}
          </Col>
        </>
      ) : null}
      <Text variant="subheading">{props.recentTitle}</Text>
      {props.loadingRecent ? (
        <LoadingScope active>
          <Col>
            {LOADING_ROW_KEYS.map((key) => (
              <LoadingCardRow key={key} />
            ))}
          </Col>
        </LoadingScope>
      ) : !props.recentRecipes || props.recentRecipes.length === 0 ? (
        <CenteredText>{props.recentEmptyMessage}</CenteredText>
      ) : (
        <Col>
          {props.recentRecipes.map((recipe) => {
            const accessory =
              props.cookLogForm && props.cookLogForm.recipeId === recipe.id ? (
                <RatingForm
                  variant="light"
                  onSubmit={props.cookLogForm.onSubmit}
                  onSkip={props.cookLogForm.onSkip}
                  isPending={props.cookLogForm.isPending}
                  title={props.cookLogForm.title}
                  notesPlaceholder={props.cookLogForm.notesPlaceholder}
                  secondaryLabel={props.cookLogForm.secondaryLabel}
                />
              ) : null;
            return (
              <RecipeRow
                key={recipe.id}
                item={recipe}
                onLogCookPress={props.onLogCookPress}
                accessory={accessory}
              />
            );
          })}
        </Col>
      )}
    </>
  );
}
