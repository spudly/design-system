import type { Meta, StoryObj } from "@storybook/react";

import { unifiedLandingFeaturesA } from "../shared/unifiedLandingFeaturesAFixture.js";

import { UnifiedLandingPageExamplesCarousel } from "./UnifiedLandingPageExamplesCarousel.js";

const meta: Meta<typeof UnifiedLandingPageExamplesCarousel> = {
  title: "Pages/Eciperay/UnifiedLandingPageExamplesCarousel",
  component: UnifiedLandingPageExamplesCarousel,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof UnifiedLandingPageExamplesCarousel>;

const tweak = unifiedLandingFeaturesA[0];

export const Default: Story = {
  args: { label: "Ask in your own words", examples: tweak?.examples ?? [] },
};

export const SingleExample: Story = {
  args: { label: "Ask in your own words", examples: (tweak?.examples ?? []).slice(0, 1) },
};
