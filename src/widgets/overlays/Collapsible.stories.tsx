import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "../actions/Button.js";
import { Text } from "../data/Text.js";
import { Col } from "../layout/Col.js";

import { Collapsible } from "./Collapsible.js";

const meta: Meta<typeof Collapsible> = {
  title: "Widgets/Overlays & Disclosure/Collapsible",
  component: Collapsible,
};

export default meta;
type Story = StoryObj<typeof Collapsible>;

const CONTENT =
  "Collapsible content: this region expands and collapses with an animated height. ".repeat(4);

export const Closed: Story = {
  render: () => (
    <Collapsible isOpen={false}>
      <Text>{CONTENT}</Text>
    </Collapsible>
  ),
};

export const Open: Story = {
  render: () => (
    <Collapsible isOpen>
      <Text>{CONTENT}</Text>
    </Collapsible>
  ),
};

function InteractiveDemo() {
  const [isOpen, setOpen] = useState(false);
  return (
    <Col gap="s">
      <Button
        variant="secondary"
        alignSelf="flex-start"
        onPress={() => {
          setOpen(!isOpen);
        }}
      >
        Toggle
      </Button>
      <Collapsible isOpen={isOpen}>
        <Text>{CONTENT}</Text>
      </Collapsible>
    </Col>
  );
}

export const Interactive: Story = { render: () => <InteractiveDemo /> };
