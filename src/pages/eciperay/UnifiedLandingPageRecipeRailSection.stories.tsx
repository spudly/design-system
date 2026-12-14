import type { Meta, StoryObj } from "@storybook/react";

import { unifiedLandingRailFixture } from "../shared/unifiedLandingRailFixture.js";

import { UnifiedLandingPageRecipeRailSection } from "./UnifiedLandingPageRecipeRailSection.js";

const meta: Meta<typeof UnifiedLandingPageRecipeRailSection> = {
  title: "Pages/Eciperay/UnifiedLandingPageRecipeRailSection",
  component: UnifiedLandingPageRecipeRailSection,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof UnifiedLandingPageRecipeRailSection>;

export const Default: Story = {
  args: {
    recipeRailTitle: unifiedLandingRailFixture.recipeRailTitle,
    recipeRail: unifiedLandingRailFixture.recipeRail,
    recipeRailEmptyMessage: unifiedLandingRailFixture.recipeRailEmptyMessage,
  },
};

export const Empty: Story = {
  args: {
    recipeRailTitle: unifiedLandingRailFixture.recipeRailTitle,
    recipeRail: [],
    recipeRailEmptyMessage: unifiedLandingRailFixture.recipeRailEmptyMessage,
  },
};

export const Loading: Story = {
  args: {
    recipeRailTitle: unifiedLandingRailFixture.recipeRailTitle,
    recipeRail: [],
    loadingRecipeRail: true,
  },
};
