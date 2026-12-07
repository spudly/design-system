import type { FC } from "react";

import { CenteredText } from "../../widgets/content/CenteredText.js";
import { DiscoveryCard } from "../../widgets/content/DiscoveryCard.js";
import { LoadingScope } from "../../contexts/LoadingScope.js";
import { LoadingCardRow } from "../../widgets/feedback/LoadingCardRow.js";
import { Col } from "../../widgets/layout/Col.js";
import { Text } from "../../widgets/data/Text.js";

import type {
  UnifiedLandingPageProps,
  UnifiedLandingPageRecipeRailItem,
} from "./UnifiedLandingPageTypes.js";

const LOADING_ROW_KEYS = ["loading-1", "loading-2", "loading-3"] as const;

/**
 * The public recipe rail of UnifiedLandingPage (#1002):
 * public recipe cards (photo, title, community rating,
 * author) rendered through DiscoveryCard, server-ordered
 * by the host (rating-first, recency tiebreak). Split into
 * its own module so every landing module exports exactly
 * one React component named after the module (Stephen's
 * 2026-12-04 review of #1006). The card column carries a
 * vertical gap (Stephen's same review: the cards had no
 * vertical spacing between them). Internal composition
 * only — never exported from the package.
 */
function railSubtitle(item: UnifiedLandingPageRecipeRailItem): string | undefined {
  const parts: string[] = [];
  if (item.authorDisplayName) parts.push(`By ${item.authorDisplayName}`);
  if (item.communityRating !== null && item.communityRating !== undefined) {
    parts.push(`Rated ${item.communityRating} out of 5`);
  }
  return parts.length > 0 ? parts.join(" · ") : undefined;
}

export type UnifiedLandingPageRecipeRailSectionProps = Pick<
  UnifiedLandingPageProps,
  "recipeRailTitle" | "recipeRail" | "recipeRailEmptyMessage" | "loadingRecipeRail"
>;

export const UnifiedLandingPageRecipeRailSection: FC<UnifiedLandingPageRecipeRailSectionProps> = (
  props,
) => {
  const { recipeRailTitle, recipeRail, recipeRailEmptyMessage, loadingRecipeRail = false } = props;
  return (
    <>
      <Text variant="subheading">{recipeRailTitle}</Text>
      {loadingRecipeRail ? (
        <LoadingScope active>
          <Col gap="m">
            {LOADING_ROW_KEYS.map((key) => (
              <LoadingCardRow key={key} />
            ))}
          </Col>
        </LoadingScope>
      ) : recipeRail.length === 0 ? (
        recipeRailEmptyMessage ? (
          <CenteredText>{recipeRailEmptyMessage}</CenteredText>
        ) : null
      ) : (
        <Col gap="m">
          {recipeRail.map((item) => {
            const subtitle = railSubtitle(item);
            return (
              <DiscoveryCard
                key={item.id}
                title={item.title}
                {...(subtitle ? { subtitle } : {})}
                imageUrl={item.imageUrl}
                href={item.href}
              />
            );
          })}
        </Col>
      )}
    </>
  );
};
