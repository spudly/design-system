import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import type { GestureResponderEvent } from "react-native";

import { Col } from "../../widgets/layout/Col.js";
import { Text } from "../../widgets/data/Text.js";

import { SwipeShellView } from "./SwipeShellView.js";
import { StoryFrame } from "./storyFrame.js";

const meta: Meta<typeof SwipeShellView> = {
  title: "Views/Shared/SwipeShellView",
  component: SwipeShellView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof SwipeShellView>;

const panels = [
  "Step 1 of 3 — heat the oil in a large skillet.",
  "Step 2 of 3 — add the chicken and brown on all sides.",
  "Step 3 of 3 — stir in the sauce and simmer until thickened.",
];

/**
 * The swipe surface in use (#982): the story holds the panel
 * index the way the eciperay host screen does — the grant
 * records the touch's start position, the release compares
 * it against its own and moves a panel past a 50px
 * threshold. The shell only fills the frame and forwards
 * the gestures; the navigation logic visible here is the
 * host's part of the contract.
 */
function SwipeStory() {
  const [index, setIndex] = useState(0);
  const [startX, setStartX] = useState(0);
  const onGrant = (event: GestureResponderEvent) => {
    setStartX(event.nativeEvent.pageX);
  };
  const onRelease = (event: GestureResponderEvent) => {
    const delta = startX - event.nativeEvent.pageX;
    if (delta > 50) {
      setIndex((current) => Math.min(panels.length - 1, current + 1));
    }
    if (delta < -50) {
      setIndex((current) => Math.max(0, current - 1));
    }
  };
  return (
    <StoryFrame variant="phone">
      <SwipeShellView onResponderGrant={onGrant} onResponderRelease={onRelease}>
        <Col grow shrink middle center p="l">
          <Text>{panels[index]}</Text>
        </Col>
      </SwipeShellView>
    </StoryFrame>
  );
}

export const SwipePanels: Story = {
  render: () => <SwipeStory />,
};

/**
 * No handlers: the shell is a plain flex-fill frame — the
 * content fills the phone frame and the shell claims no
 * responder, so the content's own controls keep their
 * touches.
 */
export const FillOnly: Story = {
  render: () => (
    <StoryFrame variant="phone">
      <SwipeShellView>
        <Col grow shrink middle center p="l">
          <Text>Full-screen content filling the shell</Text>
        </Col>
      </SwipeShellView>
    </StoryFrame>
  ),
};
