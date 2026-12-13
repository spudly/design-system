import type { Meta, StoryObj } from "@storybook/react";

import { BrandMark } from "./BrandMark.js";

const meta: Meta<typeof BrandMark> = {
  title: "Widgets/Icons/BrandMark",
  component: BrandMark,
  argTypes: {
    mark: { control: "select", options: ["eciperay", "memorize"] },
    size: { control: "number" },
  },
};

export default meta;
type Story = StoryObj<typeof BrandMark>;

export const Default: Story = {
  args: { mark: "eciperay", size: 24 },
};

export const Large: Story = {
  args: { mark: "eciperay", size: 48 },
};

export const Memorize: Story = {
  args: { mark: "memorize", size: 48 },
};
