import type { Meta, StoryObj } from "@storybook/react";

import { MealsIcon } from "./MealsIcon.js";

const meta: Meta<typeof MealsIcon> = {
  title: "Widgets/Icons/MealsIcon",
  component: MealsIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof MealsIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
