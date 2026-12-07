import type { Meta, StoryObj } from "@storybook/react";

import { Button } from "../../widgets/actions/Button.js";
import { StoryFrame } from "../shared/storyFrame.js";

import { RecipeInstructionRowView } from "./RecipeInstructionRowView.js";

const meta: Meta<typeof RecipeInstructionRowView> = {
  title: "Views/Eciperay/RecipeInstructionRowView",
  component: RecipeInstructionRowView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof RecipeInstructionRowView>;

const noop = () => {
  /* noop */
};

/** The host-bound drag handle stand-in: in the apps this node
 * is the drag container's activator (dnd-kit / DraggableFlatList). */
function DragHandle() {
  return (
    <Button
      variant="secondary"
      size="sm"
      accessibilityLabel="Reorder step 1"
      onPress={() => {
        /* noop */
      }}
    >
      Drag
    </Button>
  );
}

/** A filled step with its drag handle and remove action. */
export const Default: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <RecipeInstructionRowView
        row={{ key: "mix", body: "Whisk the flour and salt together in a large bowl." }}
        index={0}
        dragHandle={<DragHandle />}
        onBodyChange={noop}
        onRemove={noop}
      />
    </StoryFrame>
  ),
};

/** No drag handle bound: the step number, field, and remove
 * action only. */
export const WithoutDragHandle: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <RecipeInstructionRowView
        row={{ key: "bake", body: "Bake at 375°F for 25 minutes, until golden." }}
        index={1}
        onBodyChange={noop}
        onRemove={noop}
      />
    </StoryFrame>
  ),
};

/** A fresh step: the body field empty. */
export const Empty: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <RecipeInstructionRowView
        row={{ key: "new", body: "" }}
        index={2}
        dragHandle={<DragHandle />}
        onBodyChange={noop}
        onRemove={noop}
      />
    </StoryFrame>
  ),
};

/** A heading row (#1081): the section-header form — heading
 * text field, drag handle, remove — with no step number. */
export const HeadingRow: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <RecipeInstructionRowView
        row={{ key: "crust", kind: "heading", body: "For the crust" }}
        index={0}
        dragHandle={<DragHandle />}
        onBodyChange={noop}
        onRemove={noop}
      />
    </StoryFrame>
  ),
};

/** A step with a title (#1081): the title field renders above
 * the body, and the step keeps its number. */
export const StepWithTitle: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <RecipeInstructionRowView
        row={{
          key: "sear",
          kind: "step",
          title: "Sear the chicken",
          body: "Sear in a hot skillet until golden on both sides.",
        }}
        index={0}
        onBodyChange={noop}
        onTitleChange={noop}
        onRemove={noop}
      />
    </StoryFrame>
  ),
};
