import type { Meta, StoryObj } from "@storybook/react";
import { YStack } from "tamagui";

import { Button } from "./Button.js";
import { StackedButtonRow } from "./StackedButtonRow.js";

const discoverRecipesCopy = "Discover recipes";
const signUpCopy = "Sign up";
const getAppCopy = "Get the app";

const meta: Meta<typeof StackedButtonRow> = {
  title: "Widgets/Actions & Navigation/StackedButtonRow",
  component: StackedButtonRow,
};

export default meta;
type Story = StoryObj<typeof StackedButtonRow>;

export const Default: Story = {
  render: () => (
    <YStack maxWidth={640}>
      <StackedButtonRow>
        <Button href="/discover" variant="primary">
          {discoverRecipesCopy}
        </Button>
        <Button href="/sign-up" variant="secondary">
          {signUpCopy}
        </Button>
        <Button href="/get-app" variant="secondary">
          {getAppCopy}
        </Button>
      </StackedButtonRow>
    </YStack>
  ),
};
