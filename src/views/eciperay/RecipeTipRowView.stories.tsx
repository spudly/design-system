import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "../../widgets/actions/Button.js";
import { StoryFrame } from "../shared/storyFrame.js";

import { RecipeTipRowView } from "./RecipeTipRowView.js";

const meta: Meta<typeof RecipeTipRowView> = {
  title: "Views/Eciperay/RecipeTipRowView",
  component: RecipeTipRowView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof RecipeTipRowView>;

const noop = () => {
  /* noop */
};

/** The host-bound drag handle stand-in: in the apps this node
 * is the drag container's activator (dnd-kit / DraggableFlatList). */
function DragHandle() {
  return (
    <Button variant="secondary" size="sm" accessibilityLabel="Reorder tip 2" onPress={() => { /* noop */ }}>
      Drag
    </Button>
  );
}

/** A filled tip with its drag handle and remove action:
 * reordering is by drag — there are no move buttons. */
export const Default: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <RecipeTipRowView
        row={{ key: "cream", text: "Warm the cream before adding it so the sauce stays silky." }}
        index={1}
        dragHandle={<DragHandle />}
        onTextChange={noop}
        onRemove={noop}
      />
    </StoryFrame>
  ),
};

/** No drag handle bound: the field and remove action only. */
export const WithoutDragHandle: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <RecipeTipRowView
        row={{ key: "rest", text: "Let the chicken rest 5 minutes before slicing." }}
        index={0}
        onTextChange={noop}
        onRemove={noop}
      />
    </StoryFrame>
  ),
};

/** A fresh tip: the text field empty, its placeholder showing. */
export const Empty: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <RecipeTipRowView
        row={{ key: "new", text: "" }}
        index={0}
        dragHandle={<DragHandle />}
        onTextChange={noop}
        onRemove={noop}
      />
    </StoryFrame>
  ),
};
