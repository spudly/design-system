import type { Meta, StoryObj } from "@storybook/react";

import { AdminIcon } from "./AdminIcon.js";

const meta: Meta<typeof AdminIcon> = {
  title: "Widgets/Icons/AdminIcon",
  component: AdminIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof AdminIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
