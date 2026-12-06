import type { Meta, StoryObj } from "@storybook/react";
import { YStack } from "tamagui";

import { Badge } from "../data/Badge.js";
import { Text } from "../data/Text.js";

import { Button } from "./Button.js";
import { TrailingActionsRow } from "./TrailingActionsRow.js";

const colorCopy = "Color";
const addCopy = "Add";
const weeknightCopy = "Weeknight";
const editCopy = "Edit";
const deleteCopy = "Delete";
const longLeadingLabelCopy = "A long leading label that cannot share the row";

const meta: Meta<typeof TrailingActionsRow> = {
  title: "Widgets/Actions & Navigation/TrailingActionsRow",
  component: TrailingActionsRow,
};

export default meta;
type Story = StoryObj<typeof TrailingActionsRow>;

const noop = () => { /* noop */ };

export const FieldAndAction: Story = {
  render: () => (
    <YStack maxWidth={430}>
      <TrailingActionsRow leading={<Text variant="label">{colorCopy}</Text>}>
        <Button onPress={noop}>{addCopy}</Button>
      </TrailingActionsRow>
    </YStack>
  ),
};

export const ContentAndGhostButtons: Story = {
  render: () => (
    <YStack maxWidth={430}>
      <TrailingActionsRow leading={<Badge color="green">{weeknightCopy}</Badge>}>
        <Button ghost size="sm" onPress={noop}>
          {editCopy}
        </Button>
        <Button ghost size="sm" variant="danger" onPress={noop}>
          {deleteCopy}
        </Button>
      </TrailingActionsRow>
    </YStack>
  ),
};

export const Narrow: Story = {
  render: () => (
    <YStack maxWidth={220}>
      <TrailingActionsRow
        leading={
          <Text variant="label" flexShrink={1}>
            {longLeadingLabelCopy}
          </Text>
        }
      >
        <Button onPress={noop}>{addCopy}</Button>
      </TrailingActionsRow>
    </YStack>
  ),
};
