import type { Meta, StoryObj } from "@storybook/react";

import { MoreIcon } from "./MoreIcon.js";

const meta: Meta<typeof MoreIcon> = {
  title: "Widgets/Icons/MoreIcon",
  component: MoreIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof MoreIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
