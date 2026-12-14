import type { Meta, StoryObj } from "@storybook/react";

import { Text } from "../data/Text.js";

import { Col } from "./Col.js";
import { PageFrame } from "./PageFrame.js";

const meta: Meta<typeof PageFrame> = {
  title: "Widgets/Layout & Structure/PageFrame",
  component: PageFrame,
  argTypes: {
    variant: { control: "select", options: ["default", "padded", "list", "auth"] },
  },
};

export default meta;
type Story = StoryObj<typeof PageFrame>;

export const Default: Story = {
  render: (args) => (
    <PageFrame {...args}>
      <Col gap="s">
        <Text>Weeknight Chili</Text>
        <Text variant="hint">The page content renders inside the fixed phone-width frame.</Text>
      </Col>
    </PageFrame>
  ),
};

export const List: Story = {
  args: { variant: "list" },
  render: (args) => (
    <PageFrame {...args}>
      <Col gap="s">
        <Text>Recipes</Text>
        <Text variant="hint">List screens manage their own padding inside the frame.</Text>
      </Col>
    </PageFrame>
  ),
};
