import { BigFooterShell, type BigFooterData } from "../../widgets/content/BigFooter.js";
import { Button } from "../../widgets/actions/Button.js";
import { CenteredText } from "../../widgets/content/CenteredText.js";
import { DiscoveryCard } from "../../widgets/content/DiscoveryCard.js";
import { LoadingScope } from "../../contexts/LoadingScope.js";
import { LoadingCardRow } from "../../widgets/feedback/LoadingCardRow.js";
import { Col } from "../../widgets/layout/Col.js";
import { Card } from "../../widgets/layout/Card.js";
import { CardGrid } from "../../widgets/layout/CardGrid.js";
import { ScreenContainer } from "../../widgets/layout/ScreenContainer.js";
import { StackedButtonRow } from "../../widgets/actions/StackedButtonRow.js";
import { Text } from "../../widgets/data/Text.js";
import { RatingForm } from "../../widgets/form/RatingForm.js";
import {
  ConsentBannerView,
  type ConsentBannerViewProps,
} from "../../views/shared/ConsentBannerView.js";
import {
  InstallBannerView,
  type InstallBannerViewProps,
} from "../../views/shared/InstallBannerView.js";
import { RecipeRow } from "../shared/recipeRow.js";

import type { HomePageCookLogForm, HomePageRecipe } from "./HomePage.js";

/**
 * UnifiedLandingPage (#1002, companion to eciperay#832): ONE
 * page component for Eciperay's `/` surface whose content
 * varies by auth state — the RecipesPage variant pattern —
 * so the host can retire its separate guest (LandingPage)
 * and signed-in (HomePage) compositions and collapse its
 * HomeEntry fork onto this page. Stephen approved the
 * unified landing direction and all three leans on
 * 2026-12-03 (recorded on eciperay#832).
 *
 * Both variants are plain prop-driven compositions, so the
 * page is SSR-renderable for guests and signed-in users
 * alike (Stephen's #793 directives: the header always
 * renders host-side; SSR covers signed-in users too, with
 * the personalized fetches done server-side by the host and
 * the results crossing here as data).
 *
 * Lead slot (auth-variant):
 * - Guest: the LandingPage hero — title/subtitle plus the
 *   sign-in / sign-up CTAs, real links via Button's href
 *   form (the #171/#248 navigation rule).
 * - Signed-in: the personalized lead — a title/subtitle,
 *   today's meal plan (plan title + the day's entries, as
 *   data from the host's homeTodaysMealPlan query), and the
 *   user's recent recipes (the HomePage row data + cook-log
 *   form contract, rendered through the shared RecipeRow
 *   exactly as HomePage renders it, #657/#930).
 *
 * Shared sections (both variants, in this order after the
 * lead):
 * - The public recipe rail: public recipe cards (photo,
 *   title, community rating, author) rendered through
 *   DiscoveryCard, server-ordered by the host (rating-first,
 *   recency tiebreak). Public-only for everyone — the host
 *   fetches the same rail for both variants.
 * - Five feature showcases with real entry points (hrefs):
 *   AI Tweak, recipe import, meal planning, cook mode, and
 *   the MCP server (Stephen's decision: MCP is a section on
 *   this page, not a separate page). Like LandingPage's
 *   features they are FIXED slots, not an array — the page's
 *   structure is fixed, and adding a sixth feature is a
 *   deliberate contract change.
 *
 * Banners/footer keep the LandingPage conventions (#879):
 * consent/install banner state crosses as data (the banner
 * views' own prop shapes) and BigFooter data crosses as one
 * footer object. The page composes DS components only
 * (#119): it applies no styling of its own.
 */

export type UnifiedLandingPageCta = {
  label: string;
  href: string;
};

/** One feature showcase: copy plus its real entry point — the
 * card's CTA is a link carrying `href` (#248), never a press
 * callback. */
export type UnifiedLandingPageFeature = {
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
};

/**
 * One public recipe rail item, data-shaped like the host's
 * PublicRecipeDiscoveryItem (id, slug, title, imageUrl,
 * communityRating, authorDisplayName). `href` is the recipe's
 * permalink, composed host-side from the id/slug (the
 * DiscoveryCard precedent: the slug never builds links inside
 * the DS). The page composes the card's subtitle line from
 * the author and rating fields; the host's server ordering
 * (rating-first, recency tiebreak) is preserved as passed.
 */
export type UnifiedLandingPageRecipeRailItem = {
  id: string;
  slug: string;
  title: string;
  imageUrl?: string | null;
  communityRating?: number | null;
  authorDisplayName?: string | null;
  href: string;
};

/** One entry in today's meal plan: the entry's destination
 * crosses as an href (the host composes it from the entry's
 * meal/recipe target, routed by kind — host-side). */
export type UnifiedLandingPageMealPlanEntry = {
  id: string;
  title: string;
  subtitle?: string;
  href: string;
};

/** Today's meal plan as data: the plan's title plus the day's
 * entries, in the plan's order. Absent/null on the signed-in
 * lead renders no meal-plan section. */
export type UnifiedLandingPageMealPlan = {
  planTitle: string;
  entries: UnifiedLandingPageMealPlanEntry[];
};

/** The consent banner as data (#879): the ConsentBannerView prop shape, aliased per the page-prop rule. */
export type UnifiedLandingPageConsentBanner = ConsentBannerViewProps;

/** The install banner as data (#879): the InstallBannerView prop shape, aliased per the page-prop rule. */
export type UnifiedLandingPageInstallBanner = InstallBannerViewProps;

export type UnifiedLandingPageProps = {
  /** The page footer data (#410): one footer object supplied by the host; see BigFooter. */
  footer?: BigFooterData;
  consentBanner?: UnifiedLandingPageConsentBanner | null;
  installBanner?: UnifiedLandingPageInstallBanner | null;
  /** Which lead the page renders: "guest" (hero + sign-in /
   * sign-up CTAs) or "signed-in" (personalized lead). The
   * shared rail and feature sections render in both. */
  variant: "guest" | "signed-in";
  // Guest lead (the LandingPage hero content).
  heroTitle?: string;
  heroSubtitle?: string;
  signInCta?: UnifiedLandingPageCta;
  signUpCta?: UnifiedLandingPageCta;
  // Signed-in lead (the HomePage lead, extended with today's meal plan).
  title?: string;
  subtitle?: string;
  /** Section heading above today's meal plan entries. */
  todaysMealPlanTitle?: string;
  todaysMealPlan?: UnifiedLandingPageMealPlan | null;
  /** Section heading above the recent recipes. */
  recentTitle?: string;
  recentRecipes?: HomePageRecipe[];
  recentEmptyMessage?: string;
  /** Log-cook callback with the HomePage semantics: pressing a
   * recent row's stars fires it with the recipe's id; absent,
   * no log-cook control renders. */
  onLogCookPress?: (recipeId: string) => void;
  /** The expanded recent row's cook-log form (#930 contract,
   * reused from HomePage): while a form is open for a row, the
   * page renders the DS RatingForm as that row's accessory. */
  cookLogForm?: HomePageCookLogForm | null;
  loadingRecent?: boolean;
  // Shared: the public recipe rail.
  recipeRailTitle: string;
  recipeRail: UnifiedLandingPageRecipeRailItem[];
  recipeRailEmptyMessage?: string;
  loadingRecipeRail?: boolean;
  // Shared: the five fixed feature showcases.
  featuresTitle: string;
  featureAiTweak: UnifiedLandingPageFeature;
  featureImport: UnifiedLandingPageFeature;
  featureMealPlanning: UnifiedLandingPageFeature;
  featureCookMode: UnifiedLandingPageFeature;
  featureMcp: UnifiedLandingPageFeature;
};

const LOADING_ROW_KEYS = ["loading-1", "loading-2", "loading-3"] as const;

function railSubtitle(item: UnifiedLandingPageRecipeRailItem): string | undefined {
  const parts: string[] = [];
  if (item.authorDisplayName) parts.push(`By ${item.authorDisplayName}`);
  if (item.communityRating !== null && item.communityRating !== undefined) {
    parts.push(`Rated ${item.communityRating} out of 5`);
  }
  return parts.length > 0 ? parts.join(" · ") : undefined;
}

export function UnifiedLandingPage(props: UnifiedLandingPageProps) {
  const {
    footer,
    consentBanner,
    installBanner,
    variant,
    recipeRailTitle,
    recipeRail,
    recipeRailEmptyMessage,
    loadingRecipeRail = false,
    featuresTitle,
    featureAiTweak,
    featureImport,
    featureMealPlanning,
    featureCookMode,
    featureMcp,
  } = props;
  const features = [
    featureAiTweak,
    featureImport,
    featureMealPlanning,
    featureCookMode,
    featureMcp,
  ];
  return (
    <BigFooterShell footer={footer}>
      <ScreenContainer>
        <Col gap="xxl">
          {installBanner ? <InstallBannerView {...installBanner} pinning="flow" /> : null}
          {variant === "guest" ? (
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
          ) : (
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
          )}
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
          <Text variant="subheading">{featuresTitle}</Text>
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
          {consentBanner ? <ConsentBannerView {...consentBanner} /> : null}
        </Col>
      </ScreenContainer>
    </BigFooterShell>
  );
}
