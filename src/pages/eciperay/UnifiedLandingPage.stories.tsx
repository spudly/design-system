import type { Meta, StoryObj } from "@storybook/react";

import { eciperayFooterFixture } from "../shared/fixtures/eciperayFooterFixture.js";
import {
  unifiedLandingGuestFixture,
  unifiedLandingSharedFixture,
  unifiedLandingSignedInFixture,
} from "../shared/fixtures/unifiedLandingFixture.js";

import { UnifiedLandingPage } from "./UnifiedLandingPage.js";

const meta: Meta<typeof UnifiedLandingPage> = {
  title: "Pages/Eciperay/UnifiedLandingPage",
  component: UnifiedLandingPage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof UnifiedLandingPage>;

const noop = () => {
  /* noop */
};

/**
 * The unified landing (#1002): one page, two auth variants.
 * Guest renders the hero + sign-in/sign-up CTAs; SignedIn
 * renders the personalized lead (today's meal plan + recent
 * recipes with the cook-log contract). Both share the public
 * recipe rail and the feature showcases (one `features`
 * array, rendered in array order).
 */
export const Guest: Story = {
  render: () => (
    <UnifiedLandingPage
      footer={eciperayFooterFixture}
      {...unifiedLandingSharedFixture}
      {...unifiedLandingGuestFixture}
    />
  ),
};

export const GuestWide: Story = {
  parameters: { dsViewport: "full" },
  render: () => (
    <UnifiedLandingPage
      footer={eciperayFooterFixture}
      {...unifiedLandingSharedFixture}
      {...unifiedLandingGuestFixture}
    />
  ),
};

export const SignedIn: Story = {
  render: () => (
    <UnifiedLandingPage
      footer={eciperayFooterFixture}
      {...unifiedLandingSharedFixture}
      {...unifiedLandingSignedInFixture}
      onLogCookPress={noop}
    />
  ),
};

export const SignedInWide: Story = {
  parameters: { dsViewport: "full" },
  render: () => (
    <UnifiedLandingPage
      footer={eciperayFooterFixture}
      {...unifiedLandingSharedFixture}
      {...unifiedLandingSignedInFixture}
      onLogCookPress={noop}
    />
  ),
};

/** Signed-in with nothing personal yet: no meal plan, no recent recipes, empty rail. */
export const SignedInEmpty: Story = {
  render: () => (
    <UnifiedLandingPage
      footer={eciperayFooterFixture}
      {...unifiedLandingSharedFixture}
      recipeRail={[]}
      {...unifiedLandingSignedInFixture}
      todaysMealPlan={null}
      recentRecipes={[]}
    />
  ),
};

/** The signed-in lead's loading states: skeleton rows in the recent and rail regions. */
export const Loading: Story = {
  render: () => (
    <UnifiedLandingPage
      footer={eciperayFooterFixture}
      {...unifiedLandingSharedFixture}
      {...unifiedLandingSignedInFixture}
      recentRecipes={[]}
      loadingRecent
      loadingRecipeRail
    />
  ),
};
