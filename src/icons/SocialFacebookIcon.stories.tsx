import type { Meta, StoryObj } from "@storybook/react";

import { SocialFacebookIcon } from "./SocialFacebookIcon.js";

const meta: Meta<typeof SocialFacebookIcon> = {
  title: "Widgets/Icons/SocialFacebookIcon",
  component: SocialFacebookIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof SocialFacebookIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
