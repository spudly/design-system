/* eslint-disable jsx-no-literals/no-literals -- story copy is demo content, not shipped UI, so it does not flow through the i18n voice/catalog machinery this rule guards */
import type { Meta, StoryObj } from "@storybook/react";
import { YStack } from "tamagui";

import { tokens } from "../../tokens/index.js";
import { Card } from "../layout/Card.js";
import { Text } from "../data/Text.js";

import { Button } from "./Button.js";
import { ButtonRow } from "./ButtonRow.js";

const meta: Meta<typeof ButtonRow> = {
  title: "Widgets/Actions & Navigation/ButtonRow",
  component: ButtonRow,
};

export default meta;
type Story = StoryObj<typeof ButtonRow>;

export const Default: Story = {
  render: () => (
    <YStack maxWidth={360} gap={tokens.spacing[2]}>
      <Text>
        Tender chicken, garlic cream sauce with spinach and sun-dried tomatoes — the button row
        below follows the content at the separation this parent stack's gap supplies; the bar
        carries no margin of its own.
      </Text>
      <ButtonRow>
        <Button>Shopping list</Button>
        <Button variant="secondary">Edit</Button>
      </ButtonRow>
    </YStack>
  ),
};

export const Equal: Story = {
  render: () => (
    <YStack width={400} maxWidth="100%">
      <ButtonRow equal>
        <Button variant="primary">Get started</Button>
        <Button variant="secondary">Learn more</Button>
      </ButtonRow>
    </YStack>
  ),
};

export const EqualThreeButtons: Story = {
  render: () => (
    <YStack width={400} maxWidth="100%">
      <ButtonRow equal>
        <Button variant="primary">Get started</Button>
        <Button variant="secondary">Save a copy</Button>
        <Button variant="secondary">Get the mobile app</Button>
      </ButtonRow>
    </YStack>
  ),
};

export const EqualInCard: Story = {
  render: () => (
    <YStack width={400} maxWidth="100%">
      <Card>
        <ButtonRow equal>
          <Button variant="primary">Get started</Button>
          <Button variant="secondary">Save a copy</Button>
          <Button variant="secondary">Get the mobile app</Button>
        </ButtonRow>
      </Card>
    </YStack>
  ),
};
