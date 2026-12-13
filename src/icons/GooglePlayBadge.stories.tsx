import type { Meta, StoryObj } from "@storybook/react";

import { GooglePlayBadge } from "./GooglePlayBadge.js";

const meta: Meta<typeof GooglePlayBadge> = {
  title: "Widgets/Icons/GooglePlayBadge",
  component: GooglePlayBadge,
};

export default meta;
type Story = StoryObj<typeof GooglePlayBadge>;

export const Default: Story = {};
