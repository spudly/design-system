import type { Meta, StoryObj } from "@storybook/react";

import { SocialGithubIcon } from "./SocialGithubIcon.js";

const meta: Meta<typeof SocialGithubIcon> = {
  title: "Widgets/Icons/SocialGithubIcon",
  component: SocialGithubIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof SocialGithubIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
