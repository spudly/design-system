import type { Meta, StoryObj } from "@storybook/react";

import { unifiedLandingFeaturesFixture } from "../shared/unifiedLandingFeaturesFixture.js";

import { UnifiedLandingPageFeaturesSection } from "./UnifiedLandingPageFeaturesSection.js";

const meta: Meta<typeof UnifiedLandingPageFeaturesSection> = {
  title: "Pages/Eciperay/UnifiedLandingPageFeaturesSection",
  component: UnifiedLandingPageFeaturesSection,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof UnifiedLandingPageFeaturesSection>;

export const Default: Story = {
  args: {
    featuresTitle: unifiedLandingFeaturesFixture.featuresTitle,
    features: unifiedLandingFeaturesFixture.features,
  },
};

export const Empty: Story = {
  args: { featuresTitle: unifiedLandingFeaturesFixture.featuresTitle, features: [] },
};
