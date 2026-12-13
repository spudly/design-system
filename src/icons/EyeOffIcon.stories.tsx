import type { Meta, StoryObj } from "@storybook/react";

import { EyeOffIcon } from "./EyeOffIcon.js";

const meta: Meta<typeof EyeOffIcon> = {
  title: "Widgets/Icons/EyeOffIcon",
  component: EyeOffIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof EyeOffIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
