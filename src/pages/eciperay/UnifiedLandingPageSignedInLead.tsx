import type { FC } from "react";

import { CenteredText } from "../../widgets/content/CenteredText.js";
import { LoadingScope } from "../../contexts/LoadingScope.js";
import { LoadingCardRow } from "../../widgets/feedback/LoadingCardRow.js";
import { Col } from "../../widgets/layout/Col.js";
import { Text } from "../../widgets/data/Text.js";
import { RatingForm } from "../../widgets/form/RatingForm.js";
import { RecipeRow } from "../shared/recipeRow.js";

import type { UnifiedLandingPageProps } from "./UnifiedLandingPageTypes.js";

const LOADING_ROW_KEYS = ["loading-1", "loading-2", "loading-3"] as const;

export type UnifiedLandingPageSignedInLeadProps = Pick<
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

/**
 * The signed-in lead of UnifiedLandingPage (#1002) — the
 * personalized lead: a title/subtitle, today's meal plan
 * (plan title + the day's entries, as data from the host's
 * homeTodaysMealPlan query), and the user's recent recipes
 * (the HomePage row data + cook-log form contract, rendered
 * through the shared RecipeRow exactly as HomePage renders
 * it, #657/#930). Split into its own module so every
 * landing module exports exactly one React component named
 * after the module (Stephen's 2026-12-04 review of #1006).
 * Internal composition only — never exported from the
 * package.
 */
export const UnifiedLandingPageSignedInLead: FC<UnifiedLandingPageSignedInLeadProps> = (props) => {
  return (
    <>
      <Text variant="heading">{props.title}</Text>
      {props.subtitle ? <CenteredText muted>{props.subtitle}</CenteredText> : null}
      {props.todaysMealPlan ? (
        <>
          <Text variant="subheading">{props.todaysMealPlanTitle}</Text>
          <Text color="$textMuted">{props.todaysMealPlan.planTitle}</Text>
          <Col gap="m">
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
          <Col gap="m">
            {LOADING_ROW_KEYS.map((key) => (
              <LoadingCardRow key={key} />
            ))}
          </Col>
        </LoadingScope>
      ) : !props.recentRecipes || props.recentRecipes.length === 0 ? (
        <CenteredText>{props.recentEmptyMessage}</CenteredText>
      ) : (
        <Col gap="m">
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
};
