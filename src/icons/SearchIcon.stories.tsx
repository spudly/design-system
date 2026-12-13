import type { Meta, StoryObj } from "@storybook/react";

import { SearchIcon } from "./SearchIcon.js";

const meta: Meta<typeof SearchIcon> = {
  title: "Widgets/Icons/SearchIcon",
  component: SearchIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof SearchIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
