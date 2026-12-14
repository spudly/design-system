import type { Meta, StoryObj } from "@storybook/react";

import { unifiedLandingGuestFixture } from "../shared/unifiedLandingFixture.js";

import { UnifiedLandingPageGuestLead } from "./UnifiedLandingPageGuestLead.js";

const meta: Meta<typeof UnifiedLandingPageGuestLead> = {
  title: "Pages/Eciperay/UnifiedLandingPageGuestLead",
  component: UnifiedLandingPageGuestLead,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof UnifiedLandingPageGuestLead>;

export const Default: Story = {
  args: {
    heroTitle: unifiedLandingGuestFixture.heroTitle,
    heroSubtitle: unifiedLandingGuestFixture.heroSubtitle,
    signInCta: unifiedLandingGuestFixture.signInCta,
    signUpCta: unifiedLandingGuestFixture.signUpCta,
  },
};

/** Without CTAs the lead is the hero copy alone; the page supplies both CTAs in practice. */
export const WithoutCtas: Story = {
  args: {
    heroTitle: unifiedLandingGuestFixture.heroTitle,
    heroSubtitle: unifiedLandingGuestFixture.heroSubtitle,
  },
};
