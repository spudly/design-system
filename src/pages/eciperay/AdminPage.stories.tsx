import type { Meta, StoryObj } from "@storybook/react";

import { adminLandingNavFixture } from "../shared/fixtures/adminLandingNavFixture.js";
import { adminPageFixture } from "../shared/fixtures/adminPageFixture.js";
import { eciperayFooterFixture } from "../shared/fixtures/eciperayFooterFixture.js";

import { AdminPage } from "./AdminPage.js";

const meta: Meta<typeof AdminPage> = {
  title: "Pages/Eciperay/AdminPage",
  component: AdminPage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof AdminPage>;

/**
 * The landing page with its admin nav and both section
 * entries: each entry is a link card carrying its label and
 * description, and the nav marks Admin as the current
 * section.
 */
export const WithSections: Story = {
  render: () => (
    <AdminPage
      footer={eciperayFooterFixture}
      adminNav={adminLandingNavFixture}
      sections={adminPageFixture.sections}
    />
  ),
};

/** No section entries: the page renders its empty state instead of a blank list. */
export const Empty: Story = {
  render: () => (
    <AdminPage footer={eciperayFooterFixture} adminNav={adminLandingNavFixture} sections={[]} />
  ),
};

/** Without adminNav, the page renders no admin nav (the sections still list). */
export const WithoutNav: Story = {
  render: () => <AdminPage footer={eciperayFooterFixture} sections={adminPageFixture.sections} />,
};
