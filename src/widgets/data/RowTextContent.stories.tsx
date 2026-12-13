import type { Meta, StoryObj } from "@storybook/react";

import { RowTextContent } from "./RowTextContent.js";

const meta: Meta<typeof RowTextContent> = {
  title: "Widgets/Data Display/RowTextContent",
  component: RowTextContent,
  argTypes: {
    title: { control: "text" },
    subtitle: { control: "text" },
    decorative: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof RowTextContent>;

export const Default: Story = {
  args: { title: "Weeknight Chili", subtitle: "4 servings · 35 min" },
};

export const TitleOnly: Story = {
  args: { title: "Weeknight Chili" },
};
