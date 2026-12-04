import { Button } from "../../widgets/actions/Button.js";
import { CenteredText } from "../../widgets/content/CenteredText.js";
import { DiscoveryCard } from "../../widgets/content/DiscoveryCard.js";
import { LoadingScope } from "../../contexts/LoadingScope.js";
import { LoadingCardRow } from "../../widgets/feedback/LoadingCardRow.js";
import { Col } from "../../widgets/layout/Col.js";
import { Card } from "../../widgets/layout/Card.js";
import { CardGrid } from "../../widgets/layout/CardGrid.js";
import { Text } from "../../widgets/data/Text.js";

import { LOADING_ROW_KEYS } from "./UnifiedLandingPageLead.js";
import type {
  UnifiedLandingPageFeature,
  UnifiedLandingPageProps,
  UnifiedLandingPageRecipeRailItem,
} from "./UnifiedLandingPageTypes.js";

/**
 * The shared sections of UnifiedLandingPage (#1002) — the
 * public recipe rail and the five fixed feature showcases —
 * split out so each module stays under the max-lines limit.
 * Internal compositions only — never exported from the
 * package; the page module composes them.
 */

function railSubtitle(item: UnifiedLandingPageRecipeRailItem): string | undefined {
  const parts: string[] = [];
  if (item.authorDisplayName) parts.push(`By ${item.authorDisplayName}`);
  if (item.communityRating !== null && item.communityRating !== undefined) {
    parts.push(`Rated ${item.communityRating} out of 5`);
  }
  return parts.length > 0 ? parts.join(" · ") : undefined;
}

type RecipeRailSectionProps = Pick<
  UnifiedLandingPageProps,
  "recipeRailTitle" | "recipeRail" | "recipeRailEmptyMessage" | "loadingRecipeRail"
>;

export function RecipeRailSection(props: RecipeRailSectionProps) {
  const { recipeRailTitle, recipeRail, recipeRailEmptyMessage, loadingRecipeRail = false } = props;
  return (
    <>
      <Text variant="subheading">{recipeRailTitle}</Text>
      {loadingRecipeRail ? (
        <LoadingScope active>
          <Col>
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
        <Col>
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
}

type FeaturesSectionProps = Pick<
  UnifiedLandingPageProps,
  | "featuresTitle"
  | "featureAiTweak"
  | "featureImport"
  | "featureMealPlanning"
  | "featureCookMode"
  | "featureMcp"
>;

export function FeaturesSection(props: FeaturesSectionProps) {
  const features: UnifiedLandingPageFeature[] = [
    props.featureAiTweak,
    props.featureImport,
    props.featureMealPlanning,
    props.featureCookMode,
    props.featureMcp,
  ];
  return (
    <>
      <Text variant="subheading">{props.featuresTitle}</Text>
      <CardGrid>
        {features.map((feature) => (
          <Card key={feature.title}>
            <Text variant="subheading">{feature.title}</Text>
            <Text color="$textMuted">{feature.description}</Text>
            <Button href={feature.href} variant="secondary">
              {feature.ctaLabel}
            </Button>
          </Card>
        ))}
      </CardGrid>
    </>
  );
}
