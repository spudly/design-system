import type { Meta, StoryObj } from "@storybook/react";

import { SocialTwitterIcon } from "./SocialTwitterIcon.js";

const meta: Meta<typeof SocialTwitterIcon> = {
  title: "Widgets/Icons/SocialTwitterIcon",
  component: SocialTwitterIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof SocialTwitterIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
