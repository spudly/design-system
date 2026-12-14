import type { Meta, StoryObj } from "@storybook/react";

import { unifiedLandingSignedInFixture } from "../shared/unifiedLandingFixture.js";

import { UnifiedLandingPageSignedInLead } from "./UnifiedLandingPageSignedInLead.js";

const meta: Meta<typeof UnifiedLandingPageSignedInLead> = {
  title: "Pages/Eciperay/UnifiedLandingPageSignedInLead",
  component: UnifiedLandingPageSignedInLead,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof UnifiedLandingPageSignedInLead>;

const noop = () => {
  /* noop */
};

const baseArgs = {
  title: unifiedLandingSignedInFixture.title,
  subtitle: unifiedLandingSignedInFixture.subtitle,
  todaysMealPlanTitle: unifiedLandingSignedInFixture.todaysMealPlanTitle,
  todaysMealPlan: unifiedLandingSignedInFixture.todaysMealPlan,
  recentTitle: unifiedLandingSignedInFixture.recentTitle,
  recentRecipes: unifiedLandingSignedInFixture.recentRecipes,
  recentEmptyMessage: unifiedLandingSignedInFixture.recentEmptyMessage,
  onLogCookPress: noop,
};

export const Default: Story = {
  args: baseArgs,
};

/** No meal plan and no recent recipes: the recent section shows its empty message. */
export const Empty: Story = {
  args: { ...baseArgs, todaysMealPlan: null, recentRecipes: [] },
};

/** The recent section's loading treatment: skeleton rows under the lead. */
export const LoadingRecent: Story = {
  args: { ...baseArgs, recentRecipes: [], loadingRecent: true },
};
