import type { Meta, StoryObj } from "@storybook/react";

import { RecipesIcon } from "./RecipesIcon.js";

const meta: Meta<typeof RecipesIcon> = {
  title: "Widgets/Icons/RecipesIcon",
  component: RecipesIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof RecipesIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
