import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "../../widgets/actions/Button.js";
import { Text } from "../../widgets/data/Text.js";
import { Col } from "../../widgets/layout/Col.js";

import { StatusMessage } from "./StatusMessage.js";

const meta: Meta<typeof StatusMessage> = {
  title: "Views/Shared/StatusMessage",
  component: StatusMessage,
};

export default meta;
type Story = StoryObj<typeof StatusMessage>;

/** A transient confirmation, announced politely when it appears. */
export const Default: Story = {
  render: () => (
    <Col maxWidth={430} gap="l">
      <StatusMessage message="Recipe saved to your collection." />
    </Col>
  ),
};

/**
 * No message: nothing is visible, but the live region stays
 * mounted — that is what lets the NEXT message announce. Render
 * StatusMessage unconditionally, exactly like this.
 */
export const Empty: Story = {
  render: () => (
    <Col maxWidth={430} gap="l">
      <Text>No message right now — the live region is still mounted above this line.</Text>
      <StatusMessage message={null} />
    </Col>
  ),
};

/**
 * The transient pattern: an action sets the message, and a screen
 * reader announces it politely without moving focus. Toggle the
 * action and watch the line come and go under the button row.
 */
export const Transient: Story = {
  render: function TransientStory() {
    const [message, setMessage] = useState<string | null>(null);
    return (
      <Col maxWidth={430} gap="l">
        <Button
          onPress={() => { setMessage((current) => (current === null ? "Added to this week's meal plan." : null)); }
          }
        >
          Toggle confirmation
        </Button>
        <StatusMessage message={message} />
      </Col>
    );
  },
};
