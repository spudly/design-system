import type { Meta, StoryObj } from "@storybook/react";

import { MediaRowTextContent } from "./MediaRowTextContent.js";

const meta: Meta<typeof MediaRowTextContent> = {
  title: "Widgets/Data Display/MediaRowTextContent",
  component: MediaRowTextContent,
  argTypes: {
    title: { control: "text" },
    subtitle: { control: "text" },
    badgeLabel: { control: "text" },
    warningLabel: { control: "text" },
    native: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof MediaRowTextContent>;

export const Default: Story = {
  args: { title: "Weeknight Chili", subtitle: "4 servings · 35 min", native: false },
};

export const WithBadge: Story = {
  args: {
    title: "Shared Soup",
    subtitle: "6 servings · 50 min",
    badgeLabel: "Shared with you",
    native: false,
  },
};

export const WithWarning: Story = {
  args: {
    title: "Warning Stew",
    subtitle: "4 servings · 40 min",
    warningLabel: "Has recipe warnings",
    native: false,
  },
};

export const TitleOnly: Story = {
  args: { title: "Weeknight Chili", native: false },
};
