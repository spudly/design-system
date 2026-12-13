import type { Meta, StoryObj } from "@storybook/react";

import { AppStoreBadge } from "./AppStoreBadge.js";

const meta: Meta<typeof AppStoreBadge> = {
  title: "Widgets/Icons/AppStoreBadge",
  component: AppStoreBadge,
};

export default meta;
type Story = StoryObj<typeof AppStoreBadge>;

export const Default: Story = {};
