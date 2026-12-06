import type { Meta, StoryObj } from "@storybook/react";
import { YStack } from "tamagui";

import { tokens } from "../../tokens/index.js";
import { Card } from "../layout/Card.js";
import { Text } from "../data/Text.js";

import { Button } from "./Button.js";
import { ButtonRow } from "./ButtonRow.js";

const recipeDescriptionCopy =
  "Tender chicken, garlic cream sauce with spinach and sun-dried tomatoes — the button row below follows the content at the separation this parent stack's gap supplies; the bar carries no margin of its own.";
const shoppingListCopy = "Shopping list";
const editCopy = "Edit";
const getStartedCopy = "Get started";
const learnMoreCopy = "Learn more";
const saveCopyCopy = "Save a copy";
const getMobileAppCopy = "Get the mobile app";

const meta: Meta<typeof ButtonRow> = {
  title: "Widgets/Actions & Navigation/ButtonRow",
  component: ButtonRow,
};

export default meta;
type Story = StoryObj<typeof ButtonRow>;

export const Default: Story = {
  render: () => (
    <YStack maxWidth={360} gap={tokens.spacing[2]}>
      <Text>{recipeDescriptionCopy}</Text>
      <ButtonRow>
        <Button>{shoppingListCopy}</Button>
        <Button variant="secondary">{editCopy}</Button>
      </ButtonRow>
    </YStack>
  ),
};

export const Equal: Story = {
  render: () => (
    <YStack width={400} maxWidth="100%">
      <ButtonRow equal>
        <Button variant="primary">{getStartedCopy}</Button>
        <Button variant="secondary">{learnMoreCopy}</Button>
      </ButtonRow>
    </YStack>
  ),
};

export const EqualThreeButtons: Story = {
  render: () => (
    <YStack width={400} maxWidth="100%">
      <ButtonRow equal>
        <Button variant="primary">{getStartedCopy}</Button>
        <Button variant="secondary">{saveCopyCopy}</Button>
        <Button variant="secondary">{getMobileAppCopy}</Button>
      </ButtonRow>
    </YStack>
  ),
};

export const EqualInCard: Story = {
  render: () => (
    <YStack width={400} maxWidth="100%">
      <Card>
        <ButtonRow equal>
          <Button variant="primary">{getStartedCopy}</Button>
          <Button variant="secondary">{saveCopyCopy}</Button>
          <Button variant="secondary">{getMobileAppCopy}</Button>
        </ButtonRow>
      </Card>
    </YStack>
  ),
};
