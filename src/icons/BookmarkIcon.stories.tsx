import type { Meta, StoryObj } from "@storybook/react";

import { BookmarkIcon } from "./BookmarkIcon.js";

const meta: Meta<typeof BookmarkIcon> = {
  title: "Widgets/Icons/BookmarkIcon",
  component: BookmarkIcon,
  argTypes: {
    size: { control: "number" },
    color: { control: "color" },
    strokeWidth: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof BookmarkIcon>;

export const Default: Story = {
  args: { size: 24, color: "#333333" },
};

export const Large: Story = {
  args: { size: 48, color: "#333333" },
};
