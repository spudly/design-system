import type { Meta, StoryObj } from "@storybook/react";

import { SocialYoutubeIcon } from "./SocialYoutubeIcon.js";

const meta: Meta<typeof SocialYoutubeIcon> = {
  title: "Widgets/Icons/SocialYoutubeIcon",
  component: SocialYoutubeIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof SocialYoutubeIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
