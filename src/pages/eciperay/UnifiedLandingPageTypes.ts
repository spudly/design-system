import type { BigFooterData } from "../../widgets/content/BigFooter.js";
import type { ConsentBannerViewProps } from "../../views/shared/ConsentBannerView.js";
import type { InstallBannerViewProps } from "../../views/shared/InstallBannerView.js";

import type { HomePageCookLogForm, HomePageRecipe } from "./HomePage.js";

/**
 * Prop and data types for UnifiedLandingPage (#1002, companion
 * to eciperay#832). Split out of UnifiedLandingPage.tsx so each
 * module stays under the max-lines limit; the page module
 * re-exports every type here, so the public contract is
 * unchanged.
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
