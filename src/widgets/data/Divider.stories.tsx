import type { Meta, StoryObj } from "@storybook/react";

import { Row } from "../layout/Row.js";
import { Col } from "../layout/Col.js";

import { Divider } from "./Divider.js";
import { Text } from "./Text.js";

const meta: Meta<typeof Divider> = {
  title: "Widgets/Data Display/Divider",
  component: Divider,
  argTypes: {
    vertical: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof Divider>;

export const Horizontal: Story = {
  render: (args) => (
    <Col maxWidth={360} gap="s">
      <Text variant="body">Psalm 23:1</Text>
      <Divider {...args} />
      <Text variant="body">Philippians 4:6–7</Text>
    </Col>
  ),
};

export const Vertical: Story = {
  render: (args) => (
    <Row middle gap="s" height={40}>
      <Text variant="body">30 min</Text>
      <Divider {...args} vertical />
      <Text variant="body">Medium</Text>
      <Divider {...args} vertical />
      <Text variant="body">4.8 stars</Text>
    </Row>
  ),
};
