import { BigFooterShell } from "../../widgets/content/BigFooter.js";
import { Col } from "../../widgets/layout/Col.js";
import { ScreenContainer } from "../../widgets/layout/ScreenContainer.js";
import { ConsentBannerView } from "../../views/shared/ConsentBannerView.js";
import { InstallBannerView } from "../../views/shared/InstallBannerView.js";

import { GuestLead, SignedInLead } from "./UnifiedLandingPageLead.js";
import { FeaturesSection, RecipeRailSection } from "./UnifiedLandingPageSections.js";
import type { UnifiedLandingPageProps } from "./UnifiedLandingPageTypes.js";

export type {
  UnifiedLandingPageConsentBanner,
  UnifiedLandingPageCta,
  UnifiedLandingPageFeature,
  UnifiedLandingPageFeatureComparison,
  UnifiedLandingPageFeatureExample,
  UnifiedLandingPageInstallBanner,
  UnifiedLandingPageMealPlan,
  UnifiedLandingPageMealPlanEntry,
  UnifiedLandingPageProps,
  UnifiedLandingPageRecipeRailItem,
} from "./UnifiedLandingPageTypes.js";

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
 *   Tweak, recipe import, meal planning, cook mode, and
 *   the MCP server (Stephen's decision: MCP is a section on
 *   this page, not a separate page). Like LandingPage's
 *   features they are FIXED slots, not an array — the page's
 *   structure is fixed, and adding a sixth feature is a
 *   deliberate contract change. Per Stephen's 2026-12-04
 *   rework direction they are photo-forward marketing
 *   sections — a full pitch per feature, concrete usage
 *   examples behind DS Tabs, and a before/after comparison
 *   behind a DS Switch where a feature carries one — not a
 *   list of buttons with one-liners.
 *
 * Banners/footer keep the LandingPage conventions (#879):
 * consent/install banner state crosses as data (the banner
 * views' own prop shapes) and BigFooter data crosses as one
 * footer object. The page composes DS components only
 * (#119): it applies no styling of its own.
 *
 * The leads and shared sections live in the colocated
 * UnifiedLandingPageLead / UnifiedLandingPageSections
 * modules, and the prop types in UnifiedLandingPageTypes,
 * so every module stays under the max-lines limit.
 */

export function UnifiedLandingPage(props: UnifiedLandingPageProps) {
  const { footer, consentBanner, installBanner, variant } = props;
  return (
    <BigFooterShell footer={footer}>
      <ScreenContainer>
        <Col gap="xxl">
          {installBanner ? <InstallBannerView {...installBanner} pinning="flow" /> : null}
          {variant === "guest" ? GuestLead(props) : SignedInLead(props)}
          {RecipeRailSection(props)}
          {FeaturesSection(props)}
          {consentBanner ? <ConsentBannerView {...consentBanner} /> : null}
        </Col>
      </ScreenContainer>
    </BigFooterShell>
  );
}
