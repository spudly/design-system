import type { Meta, StoryObj } from "@storybook/react";

import { Col } from "../layout/Col.js";

import { TextActionCardRow } from "./TextActionCardRow.js";

const meta: Meta<typeof TextActionCardRow> = {
  title: "Widgets/Content/TextActionCardRow",
  component: TextActionCardRow,
};

export default meta;
type Story = StoryObj<typeof TextActionCardRow>;

export const Default: Story = {
  render: (args) => (
    <Col maxWidth={430}>
      <TextActionCardRow {...args} />
    </Col>
  ),
  args: {
    title: "Taco night",
    subtitle: "Beef tacos, elote, lime crema",
    href: "/meals/1",
    actionLabel: "Delete",
    onActionPress: () => { /* noop */ },
  },
};

export const TitleOnly: Story = {
  render: (args) => (
    <Col maxWidth={430}>
      <TextActionCardRow {...args} />
    </Col>
  ),
  args: {
    title: "Soup Sunday",
    href: "/meals/2",
    actionLabel: "Delete",
    onActionPress: () => { /* noop */ },
  },
};
