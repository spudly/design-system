import type { Meta, StoryObj } from "@storybook/react";

import { ProfileIcon } from "./ProfileIcon.js";

const meta: Meta<typeof ProfileIcon> = {
  title: "Widgets/Icons/ProfileIcon",
  component: ProfileIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof ProfileIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
