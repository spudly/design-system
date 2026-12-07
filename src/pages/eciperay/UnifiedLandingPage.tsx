import type { FC } from "react";

import { BigFooterShell } from "../../widgets/content/BigFooter.js";
import { Col } from "../../widgets/layout/Col.js";
import { ScreenContainer } from "../../widgets/layout/ScreenContainer.js";
import { ConsentBannerView } from "../../views/shared/ConsentBannerView.js";
import { InstallBannerView } from "../../views/shared/InstallBannerView.js";

import { UnifiedLandingPageFeaturesSection } from "./UnifiedLandingPageFeaturesSection.js";
import { UnifiedLandingPageGuestLead } from "./UnifiedLandingPageGuestLead.js";
import { UnifiedLandingPageRecipeRailSection } from "./UnifiedLandingPageRecipeRailSection.js";
import { UnifiedLandingPageSignedInLead } from "./UnifiedLandingPageSignedInLead.js";
import type { UnifiedLandingPageProps } from "./UnifiedLandingPageTypes.js";

export type {
  UnifiedLandingPageConsentBanner,
  UnifiedLandingPageCta,
  UnifiedLandingPageFeature,
  UnifiedLandingPageFeatureComparison,
  UnifiedLandingPageFeatureExample,
  UnifiedLandingPageFeatureImageSide,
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
 * - The feature showcases: the host passes the features as
 *   ONE array prop and the page renders them in array order
 *   (Stephen's 2026-12-04 review of #1006 — no per-feature
 *   props). Per Stephen's 2026-12-04 rework direction they
 *   are photo-forward marketing sections — the photo beside
 *   the copy (sides alternating down the page, or the side
 *   a feature chooses via its `imageSide`), a full pitch
 *   per feature, concrete usage examples in an auto-rotating carousel,
 *   a before/after comparison behind a DS Switch where a
 *   feature carries one, and a primary-button CTA — not a
 *   list of buttons with one-liners.
 *
 * Banners/footer keep the LandingPage conventions (#879):
 * consent/install banner state crosses as data (the banner
 * views' own prop shapes) and BigFooter data crosses as one
 * footer object. The page composes DS components only
 * (#119): it applies no styling of its own.
 *
 * Every landing module exports exactly one React component
 * named after the module (Stephen's 2026-12-04 review of
 * #1006): the leads, the two shared sections, and the
 * showcase (with its examples/comparison blocks) each live
 * in their own colocated module, and the prop types in
 * UnifiedLandingPageTypes, so every module also stays
 * under the max-lines limit.
 */
export const UnifiedLandingPage: FC<UnifiedLandingPageProps> = (props) => {
  const { footer, consentBanner, installBanner, variant } = props;
  return (
    <BigFooterShell footer={footer}>
      <ScreenContainer>
        <Col gap="xxl">
          {installBanner ? <InstallBannerView {...installBanner} pinning="flow" /> : null}
          {variant === "guest" ? (
            <UnifiedLandingPageGuestLead {...props} />
          ) : (
            <UnifiedLandingPageSignedInLead {...props} />
          )}
          <UnifiedLandingPageRecipeRailSection {...props} />
          <UnifiedLandingPageFeaturesSection {...props} />
          {consentBanner ? <ConsentBannerView {...consentBanner} /> : null}
        </Col>
      </ScreenContainer>
    </BigFooterShell>
  );
};
