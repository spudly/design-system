import type { Meta, StoryObj } from "@storybook/react";

import { eciperayFooterFixture } from "../shared/fixtures/eciperayFooterFixture.js";
import { eciperayInstallBannerFixture } from "../shared/fixtures/eciperayInstallBannerFixture.js";
import {
  landingFixture,
  landingFourFeatureFixture,
} from "../shared/fixtures/landingFixture.js";
import { shellConsentBannerFixture } from "../shared/fixtures/shellConsentBannerFixture.js";

import { LandingPage } from "./LandingPage.js";

const meta: Meta<typeof LandingPage> = {
  title: "Pages/Eciperay/LandingPage",
  component: LandingPage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof LandingPage>;

/**
 * The landing is a static view — one state, all content from
 * props — so a single story renders the whole page: hero, the
 * three link CTAs, and the three fixed feature cards. Default
 * defaults to the phone viewport (430×844) like the other page
 * stories; Wide renders the same page unconstrained so the
 * wide-web layout can be checked (the CTA row in one row, the
 * three feature cards sharing a row at their 260px basis) —
 * the colocated LandingPage.test.steps.md section names which story each
 * layout check uses.
 */
export const Default: Story = {
  render: () => (
    <>
      <LandingPage footer={eciperayFooterFixture} {...landingFixture} />
    </>
  ),
};

export const Wide: Story = {
  parameters: { dsViewport: "full" },
  render: () => <LandingPage footer={eciperayFooterFixture} {...landingFixture} />,
};

/**
 * The four-card landing (#1126): the optional `featureFour`
 * renders as a fourth card after the original three. At the
 * phone viewport the four cards stack at their 260px basis
 * instead of squeezing.
 */
export const WithFourFeatures: Story = {
  render: () => (
    <>
      <LandingPage footer={eciperayFooterFixture} {...landingFourFeatureFixture} />
    </>
  ),
};

/**
 * The four-card landing unconstrained (#1126): the four cards
 * share one row at their 260px basis where the row has room,
 * wrapping two-by-two at narrower widths.
 */
export const WithFourFeaturesWide: Story = {
  parameters: { dsViewport: "full" },
  render: () => <LandingPage footer={eciperayFooterFixture} {...landingFourFeatureFixture} />,
};

/** Consent outstanding on the signed-out surface (#879): the page renders the bottom-pinned consent banner itself. */
export const WithConsentBanner: Story = {
  render: () => (
    <>
      <LandingPage
        footer={eciperayFooterFixture}
        {...landingFixture}
        consentBanner={shellConsentBannerFixture}
      />
    </>
  ),
};

/** Both banners visible (#879): the install banner pins to the top, the consent banner to the bottom. */
export const WithBanners: Story = {
  render: () => (
    <>
      <LandingPage
        footer={eciperayFooterFixture}
        {...landingFixture}
        consentBanner={shellConsentBannerFixture}
        installBanner={eciperayInstallBannerFixture}
      />
    </>
  ),
};
