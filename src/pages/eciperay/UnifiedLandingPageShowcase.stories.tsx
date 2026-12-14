import type { Meta, StoryObj } from "@storybook/react";

import { unifiedLandingFeaturesA } from "../shared/unifiedLandingFeaturesAFixture.js";

import { UnifiedLandingPageShowcase } from "./UnifiedLandingPageShowcase.js";

const meta: Meta<typeof UnifiedLandingPageShowcase> = {
  title: "Pages/Eciperay/UnifiedLandingPageShowcase",
  component: UnifiedLandingPageShowcase,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof UnifiedLandingPageShowcase>;

const tweak = unifiedLandingFeaturesA[0] as NonNullable<(typeof unifiedLandingFeaturesA)[number]>;

export const ImageLeft: Story = {
  args: { feature: tweak, imageSide: "left" },
};

export const ImageRight: Story = {
  args: { feature: tweak, imageSide: "right" },
};

/** A feature with no photo: the copy column takes the full card width. */
export const WithoutImage: Story = {
  args: { feature: { ...tweak, imageUrl: null }, imageSide: "left" },
};
