import type { Meta, StoryObj } from "@storybook/react";
import { View } from "tamagui";

import { Text } from "../data/Text.js";
import { Row } from "../layout/Row.js";

import { ActionBar } from "./ActionBar.js";
import { Button } from "./Button.js";

const meta: Meta<typeof ActionBar> = {
  title: "Widgets/Actions & Navigation/ActionBar",
  component: ActionBar,
  argTypes: {
    placement: {
      control: "select",
      options: ["top", "bottom"],
    },
  },
};

export default meta;
type Story = StoryObj<typeof ActionBar>;

// The bar is absolutely positioned, so stories render it inside a
// relatively positioned frame standing in for a screen.
function ScreenFrame({ children }: { children: React.ReactNode }) {
  return (
    <View
      position="relative"
      height={360}
      maxWidth={480}
      borderWidth={1}
      borderColor="#ccc"
      borderStyle="dashed"
      overflow="hidden"
    >
      <View padding={16}>
        <Text variant="body">Screen content scrolls beneath the pinned bar.</Text>
      </View>
      {children}
    </View>
  );
}

export const Bottom: Story = {
  render: (args) => (
    <ScreenFrame>
      <ActionBar {...args} placement="bottom">
        <Row gap="m" right>
          <Button variant="secondary">Cancel</Button>
          <Button variant="primary">Save changes</Button>
        </Row>
      </ActionBar>
    </ScreenFrame>
  ),
};

export const Top: Story = {
  render: (args) => (
    <ScreenFrame>
      <ActionBar {...args} placement="top">
        <Row gap="m" right>
          <Button ghost size="sm">
            Dismiss
          </Button>
          <Button variant="primary" size="sm">
            Accept
          </Button>
        </Row>
      </ActionBar>
    </ScreenFrame>
  ),
};

export const WithMessage: Story = {
  render: (args) => (
    <ScreenFrame>
      <ActionBar {...args} placement="bottom">
        <Text variant="body">We use cookies to improve Eciperay.</Text>
        <Row gap="m" right>
          <Button variant="secondary">Decline</Button>
          <Button variant="primary">Accept</Button>
        </Row>
      </ActionBar>
    </ScreenFrame>
  ),
};
