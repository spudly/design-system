import type { Meta, StoryObj } from "@storybook/react";

import { SocialLinkedinIcon } from "./SocialLinkedinIcon.js";

const meta: Meta<typeof SocialLinkedinIcon> = {
  title: "Widgets/Icons/SocialLinkedinIcon",
  component: SocialLinkedinIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof SocialLinkedinIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
