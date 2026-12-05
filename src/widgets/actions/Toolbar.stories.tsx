import type { Meta, StoryObj } from "@storybook/react";
import { YStack } from "tamagui";

import { Toolbar } from "./Toolbar.js";
import { VersionToolbar } from "./versionToolbar.js";

const meta: Meta<typeof Toolbar> = {
  title: "Widgets/Actions & Navigation/Toolbar",
  component: Toolbar,
};

export default meta;
type Story = StoryObj<typeof Toolbar>;

export const Default: Story = {
  render: () => (
    <YStack maxWidth={430}>
      <VersionToolbar />
    </YStack>
  ),
};
