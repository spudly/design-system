import type { Meta, StoryObj } from "@storybook/react";

import { adminUsersNavFixture } from "./fixtures/adminUsersNavFixture.js";
import { AdminSectionNav } from "./AdminSectionNav.js";

const meta: Meta<typeof AdminSectionNav> = {
  title: "Pages/Eciperay/AdminSectionNav",
  component: AdminSectionNav,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof AdminSectionNav>;

/**
 * The shared admin section navigation (#1018), filed under the
 * Eciperay page category: the page-story contract (#70) admits
 * only the Eciperay and Memorize categories, and every consumer
 * of this nav is an Eciperay admin page.
 */
export const UsersCurrent: Story = {
  args: { nav: adminUsersNavFixture },
};

export const TagsCurrent: Story = {
  args: { nav: { ...adminUsersNavFixture, current: "tags" } },
};
