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

/**
 * One concrete usage example for a feature showcase (#1002
 * rework, Stephen 2026-12-04): a slide label, the prompt in
 * the user's own words — for conversational features, the
 * words the user says to their own assistant or types into
 * the feature — and the result they get back, written the
 * way Eciperay reports it (first person; #1000's voice rule
 * — Eciperay is the actor, never "AI"). Examples render
 * as slides in the showcase's carousel; the first example
 * is the initially shown slide.
 */
export type UnifiedLandingPageFeatureExample = {
  label: string;
  prompt: string;
  result?: string;
};

/**
 * A before/after comparison for a feature showcase (#1002
 * rework): the showcase renders it through the DS Switch —
 * `toggleLabel` names the switch, off shows the before
 * label/text, on shows the after label/text. Tweak's
 * original-vs-tweaked recipe is the canonical case.
 */
export type UnifiedLandingPageFeatureComparison = {
  toggleLabel: string;
  beforeLabel: string;
  beforeText: string;
  afterLabel: string;
  afterText: string;
};

/** Which side of a feature showcase its image renders on
 * (Stephen's 2026-12-04 review of #1006): "left" or "right".
 * A feature may choose its own side via
 * `UnifiedLandingPageFeature.imageSide`; when it does not,
 * the features section alternates sides down the page. */
export type UnifiedLandingPageFeatureImageSide = "left" | "right";

/** One feature showcase: a photo-forward marketing section
 * (Stephen 2026-12-04 — the landing page sells the app, it
 * does not index it). `description` is the feature's pitch
 * and `detail` an optional second pitch paragraph — what it
 * does, why it is different, how it is actually used, never
 * a one-liner. `imageUrl` is the section's real photography
 * (rendered to the side of the copy — see `imageSide`;
 * `imageAlt` names it when it carries meaning). `examples`
 * / `comparison` carry the interactive usage material (see
 * their types). Copy follows #1000's voice rule: Eciperay
 * speaks in first person and is the actor — no copy credits
 * AI with doing the work. The section's CTA is a primary
 * button carrying `href` (#248), never a press callback. */
export type UnifiedLandingPageFeature = {
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
  imageUrl?: string | null;
  imageAlt?: string;
  /** The side this showcase's image renders on; absent, the
   * features section alternates sides by position. */
  imageSide?: UnifiedLandingPageFeatureImageSide;
  detail?: string;
  examplesTitle?: string;
  examples?: UnifiedLandingPageFeatureExample[];
  comparison?: UnifiedLandingPageFeatureComparison;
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
  // Shared: the feature showcases, as ONE array rendered in
  // array order (Stephen's 2026-12-04 review of #1006 — no
  // per-feature props, no enumerated slots).
  featuresTitle: string;
  features: UnifiedLandingPageFeature[];
};
