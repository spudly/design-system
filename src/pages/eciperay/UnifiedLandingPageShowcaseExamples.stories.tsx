import type { Meta, StoryObj } from "@storybook/react";

import { unifiedLandingFeaturesA } from "../shared/unifiedLandingFeaturesAFixture.js";

import { UnifiedLandingPageShowcaseExamples } from "./UnifiedLandingPageShowcaseExamples.js";

const meta: Meta<typeof UnifiedLandingPageShowcaseExamples> = {
  title: "Pages/Eciperay/UnifiedLandingPageShowcaseExamples",
  component: UnifiedLandingPageShowcaseExamples,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof UnifiedLandingPageShowcaseExamples>;

const tweak = unifiedLandingFeaturesA[0];

export const Default: Story = {
  args: {
    title: "Ask in your own words",
    featureTitle: "Tweak",
    examples: tweak?.examples ?? [],
  },
};

/** Without a heading the carousel takes the feature title as its accessible name. */
export const WithoutTitle: Story = {
  args: { featureTitle: "Tweak", examples: tweak?.examples ?? [] },
};

/** An empty example list renders nothing at all. */
export const Empty: Story = {
  args: { title: "Ask in your own words", featureTitle: "Tweak", examples: [] },
};
