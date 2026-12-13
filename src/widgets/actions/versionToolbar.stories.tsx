import type { Meta, StoryObj } from "@storybook/react";

import { VersionToolbar } from "./versionToolbar.js";

const meta: Meta<typeof VersionToolbar> = {
  title: "Widgets/Actions & Navigation/VersionToolbar",
  component: VersionToolbar,
};

export default meta;
type Story = StoryObj<typeof VersionToolbar>;

export const Default: Story = {};
