import type { Meta, StoryObj } from "@storybook/react";

import { StoryFrame } from "../shared/storyFrame.js";

import { DragActivatorView } from "./DragActivatorView.js";

const meta: Meta<typeof DragActivatorView> = {
  title: "Views/Eciperay/DragActivatorView",
  component: DragActivatorView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof DragActivatorView>;

/** The activator at rest: the DS grip centered in a
 * chrome-less button surface with the grab cursor. */
export const Default: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <DragActivatorView />
    </StoryFrame>
  ),
};

/** A caller-supplied accessible name, for a row the
 * activator reorders by name. */
export const CustomLabel: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <DragActivatorView accessibilityLabel="Reorder ingredient 1" />
    </StoryFrame>
  ),
};

/** A drag in flight: the host's drag state crosses as
 * semantic props — the transform/transition position the
 * surface, the dragged opacity dims it, and `isDragging`
 * switches the cursor to grabbing. */
export const Dragging: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <DragActivatorView
        dragTransform="translate3d(24px, 12px, 0)"
        dragTransition="transform 200ms ease"
        dragOpacity={0.5}
        isDragging
      />
    </StoryFrame>
  ),
};
