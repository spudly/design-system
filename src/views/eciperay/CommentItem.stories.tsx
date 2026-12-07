import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { SkeletonOverlayFrame } from "../../widgets/data/skeletonOverlay.js";

import { CommentItem } from "./CommentItem.js";

const meta: Meta<typeof CommentItem> = {
  title: "Views/Eciperay/CommentItem",
  component: CommentItem,
};

export default meta;
type Story = StoryObj<typeof CommentItem>;

export const Default: Story = {
  args: {
    authorName: "Chef Demo",
    body: "Doubled the garlic — excellent.",
  },
};

export const Stale: Story = {
  args: {
    authorName: "Chef Demo",
    body: "Worked well with the old sauce ratio.",
    isStale: true,
    staleHintLabel: "Based on an older version",
  },
};

export const Loading: Story = {
  args: {
    authorName: "Chef Demo",
    body: "Doubled the garlic — excellent.",
    loading: true,
  },
};

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
// The body is long enough to wrap to two lines at this width —
// the skeleton's two body lines stand in for a wrapped comment,
// so the overlay pairs two loaded lines with two bones.
export const LoadingOverlay: Story = {
  render: () => (
    <SkeletonOverlayFrame
      maxWidth={300}
      overlay={
        <CommentItem
                  authorName="Chef Demo"
                  body="Doubled the garlic — excellent. The kids asked for seconds."
                  canEdit
                  canDelete
                  onDelete={() => { /* noop */ }}
                  loading
                />
      }
    >
      <CommentItem
              authorName="Chef Demo"
              body="Doubled the garlic — excellent. The kids asked for seconds."
              canEdit
              canDelete
              onDelete={() => { /* noop */ }}
            />
    </SkeletonOverlayFrame>
  ),
};

export const OwnComment: Story = {
  render: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [editing, setEditing] = useState(false);
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [draft, setDraft] = useState("Doubled the garlic — excellent.");
    return (
      <CommentItem
        authorName="Chef Demo"
        body="Doubled the garlic — excellent."
        canEdit
        canDelete
        isEditing={editing}
        editDraft={draft}
        onEditDraftChange={setDraft}
        onStartEdit={() => {
          setEditing(true);
        }}
        onCancelEdit={() => {
          setEditing(false);
        }}
        onSaveEdit={() => {
          setEditing(false);
        }}
        onDelete={() => { /* noop */ }}
      />
    );
  },
};
