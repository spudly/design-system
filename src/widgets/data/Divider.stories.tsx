import type { Meta, StoryObj } from "@storybook/react";
import { XStack, YStack } from "tamagui";

import { Divider } from "./Divider.js";
import { Text } from "./Text.js";

const psalm231Copy = "Psalm 23:1";
const philippians467Copy = "Philippians 4:6–7";
const mediumCopy = "Medium";
const min30Copy = "30 min";
const stars48Copy = "4.8 stars";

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
    <YStack maxWidth={360}>
      <Text variant="body">{psalm231Copy}</Text>
      <Divider {...args} style={{ marginTop: 8, marginBottom: 8 }} />
      <Text variant="body">{philippians467Copy}</Text>
    </YStack>
  ),
};

export const Vertical: Story = {
  render: (args) => (
    <XStack alignItems="center" gap={8} height={40}>
      <Text variant="body">{min30Copy}</Text>
      <Divider {...args} vertical />
      <Text variant="body">{mediumCopy}</Text>
      <Divider {...args} vertical />
      <Text variant="body">{stars48Copy}</Text>
    </XStack>
  ),
};
