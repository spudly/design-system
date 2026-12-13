import type { Meta, StoryObj } from "@storybook/react";

import { Text } from "./data/Text.js";
import { Card } from "./layout/Card.js";
import { Col } from "./layout/Col.js";

import { LinkOverlay } from "./linkOverlay.js";

const meta: Meta<typeof LinkOverlay> = {
  title: "Widgets/LinkOverlay",
  component: LinkOverlay,
  argTypes: {
    href: { control: "text" },
    accessibilityLabel: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof LinkOverlay>;

export const Default: Story = {
  args: { href: "/recipes/1", accessibilityLabel: "Open Weeknight Chili" },
  render: (args) => (
    <Col maxWidth={430} p="l">
      {/* The frame is position:relative and the overlay is its
          last child (the topmost layer), per LinkOverlay's
          layering contract: the overlay takes the surface's
          presses and carries the row's one accessibility stop. */}
      <Card position="relative">
        <Text>Weeknight Chili</Text>
        <Text variant="hint">4 servings · 35 min</Text>
        <LinkOverlay {...args} />
      </Card>
    </Col>
  ),
};
