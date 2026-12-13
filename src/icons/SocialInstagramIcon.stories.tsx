import type { Meta, StoryObj } from "@storybook/react";

import { SocialInstagramIcon } from "./SocialInstagramIcon.js";

const meta: Meta<typeof SocialInstagramIcon> = {
  title: "Widgets/Icons/SocialInstagramIcon",
  component: SocialInstagramIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof SocialInstagramIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
