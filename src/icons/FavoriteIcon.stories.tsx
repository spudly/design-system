import type { Meta, StoryObj } from "@storybook/react";

import { FavoriteIcon } from "./FavoriteIcon.js";

const meta: Meta<typeof FavoriteIcon> = {
  title: "Widgets/Icons/FavoriteIcon",
  component: FavoriteIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof FavoriteIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
