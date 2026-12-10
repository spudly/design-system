import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Text } from "../data/Text.js";
import { Col } from "../layout/Col.js";

import { PressAndHoldButton } from "./PressAndHoldButton.js";

const meta: Meta<typeof PressAndHoldButton> = {
  title: "Widgets/Actions & Navigation/PressAndHoldButton",
  component: PressAndHoldButton,
};

export default meta;
type Story = StoryObj<typeof PressAndHoldButton>;

const noop = () => {
  /* noop */
};

/** The default hold button at rest: the "Press and hold to activate" status line is the affordance — this reads as press-and-hold, not a normal click button, before any interaction. Press and hold for ~1.8s (mouse, touch, or Space/Enter) while the button itself fills; releasing early resets it. An ordinary click never activates it. */
export const Default: Story = {
  args: { children: "Hold to confirm", onHoldComplete: noop },
};

/** Mid-hold (seeded at 50%): a darker fill covers the left half of the button behind the label and the status line reads "Keep holding — 50%", so the remaining hold reads at a glance. */
export const Holding: Story = {
  args: { children: "Hold to confirm", initialProgress: 0.5, onHoldComplete: noop },
};

/** Completed (seeded): the fill covers the whole button and the status line shows "Activated" in the success treatment for the completion dwell before the widget resets. */
export const Completed: Story = {
  args: { variant: "danger", children: "Delete account", initialCompleted: true, onHoldComplete: noop },
};

/** The destructive form, as the AdminUsersPage delete confirmation renders it. */
export const Danger: Story = {
  args: { variant: "danger", children: "Delete account", onHoldComplete: noop },
};

/** A disabled hold button cannot start a hold — the delete confirmation keeps it disabled until the typed email matches the account's. */
export const Disabled: Story = {
  args: { variant: "danger", children: "Delete account", disabled: true, onHoldComplete: noop },
};

/** Stateful wrapper for the CompletesOnce story: counts completed holds. */
function CompletesOnceStory() {
  const [count, setCount] = useState(0);
  return (
    <Col gap="m">
      <PressAndHoldButton
        variant="danger"
        holdDurationMs={1200}
        onHoldComplete={() => {
          setCount((value) => value + 1);
        }}
      >
        Delete account
      </PressAndHoldButton>
      <Text variant="body">{`Completed holds: ${count}`}</Text>
    </Col>
  );
}

/** A completed hold fires its callback exactly once; the status line counts completions. */
export const CompletesOnce: Story = {
  render: () => <CompletesOnceStory />,
};
