import type { Meta, StoryObj } from "@storybook/react";

import { Col } from "../layout/Col.js";

import { MessageCard } from "./MessageCard.js";

const meta: Meta<typeof MessageCard> = {
  title: "Widgets/Content/MessageCard",
  component: MessageCard,
  decorators: [
    (Story) => (
      <Col width={430} maxWidth="100%" height={640}>
        <Story />
      </Col>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof MessageCard>;

export const Default: Story = {
  args: {
    title: "Page not found",
    message: "This page may have moved or no longer exists.",
  },
};

export const LongMessage: Story = {
  args: {
    title: "This link has expired",
    message:
      "The link you followed is no longer valid. Ask the person who shared it to send a fresh one, or start again from the home page.",
  },
};
