import type { Meta, StoryObj } from "@storybook/react";

import { BackIcon } from "./BackIcon.js";

const meta: Meta<typeof BackIcon> = {
  title: "Widgets/Icons/BackIcon",
  component: BackIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof BackIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
