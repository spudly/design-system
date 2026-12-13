import type { Meta, StoryObj } from "@storybook/react";

import { EyeIcon } from "./EyeIcon.js";

const meta: Meta<typeof EyeIcon> = {
  title: "Widgets/Icons/EyeIcon",
  component: EyeIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof EyeIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
