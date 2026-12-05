import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Col } from "../../widgets/layout/Col.js";
import { Text } from "../../widgets/data/Text.js";

import { HostActionButtonView } from "./HostActionButtonView.js";
import { StoryFrame } from "./storyFrame.js";

const meta: Meta<typeof HostActionButtonView> = {
  title: "Views/Shared/HostActionButtonView",
  component: HostActionButtonView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof HostActionButtonView>;

/**
 * The pending-image modal's action row in miniature: the
 * primary confirmation beside the secondary alternative —
 * the arrangement the host's modals compose from these
 * buttons. The pressed action's name reports below the row.
 */
function ModalActionsStory() {
  const [pressed, setPressed] = useState("none");
  return (
    <StoryFrame variant="panel">
      <Col gap="m">
        <HostActionButtonView
          label="Use photo"
          onPress={() => {
            setPressed("Use photo");
          }}
        />
        <HostActionButtonView
          label="Crop photo"
          variant="secondary"
          onPress={() => {
            setPressed("Crop photo");
          }}
        />
        <Text>{`Last pressed: ${pressed}`}</Text>
      </Col>
    </StoryFrame>
  );
}

export const Primary: Story = {
  render: () => <ModalActionsStory />,
};

/** The low-emphasis alternative form: a secondary action. */
export const Secondary: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <HostActionButtonView label="Crop photo" variant="secondary" />
    </StoryFrame>
  ),
};

/** A destructive action — Discard — in the danger variant. */
export const Danger: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <HostActionButtonView label="Discard photo" variant="danger" />
    </StoryFrame>
  ),
};

/** An unavailable action: rendered disabled, it does not activate. */
export const Disabled: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <HostActionButtonView label="Use photo" disabled />
    </StoryFrame>
  ),
};

/** The link form: an href makes the control a real link. */
export const LinkForm: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <HostActionButtonView label="Back to recipes" href="/recipes" variant="secondary" />
    </StoryFrame>
  ),
};
