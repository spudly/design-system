import type { Meta, StoryObj } from "@storybook/react";

import { Text } from "../../widgets/data/Text.js";

import { StoryFrame, StoryLoadingOverlay } from "./storyFrame.js";

const meta: Meta<typeof StoryFrame> = {
  title: "Views/Shared/storyFrame",
  component: StoryFrame,
};

export default meta;
type Story = StoryObj<typeof StoryFrame>;

export const Default: Story = {
  render: () => (
    <StoryFrame>
      <Text>Content inside the plain 430px column</Text>
    </StoryFrame>
  ),
};

export const Panel: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <Text>Content inside the padded panel frame</Text>
    </StoryFrame>
  ),
};

export const Phone: Story = {
  render: () => (
    <StoryFrame variant="phone">
      <Text>Content inside the fixed-height phone frame</Text>
    </StoryFrame>
  ),
};

/** The loading-overlay composition: the skeleton layer rendered over the loaded content at reduced opacity. */
export const LoadingOverlay: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <StoryLoadingOverlay
        overlay={
          <Text>Loading skeleton layer</Text>
        }
      >
        <Text>Loaded content under the overlay</Text>
      </StoryLoadingOverlay>
    </StoryFrame>
  ),
};
