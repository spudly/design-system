import type { Meta, StoryObj } from "@storybook/react";

import { StoryFrame } from "../shared/storyFrame.js";
import { SkeletonOverlayFrame } from "../../widgets/data/skeletonOverlay.js";

import { RecipeCommentsView } from "./RecipeCommentsView.js";

const meta: Meta<typeof RecipeCommentsView> = {
  title: "Views/Eciperay/RecipeCommentsView",
  component: RecipeCommentsView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof RecipeCommentsView>;

const comments = [
  {
    id: "c1",
    authorName: "Alex",
    body: "Doubled the paprika and it was perfect.",
    canEdit: true,
    canDelete: true,
  },
  { id: "c2", authorName: "Sam", body: "Worked great with chicken thighs instead.", isStale: true },
];

export const WithComposer: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <RecipeCommentsView
        comments={comments}
        staleHintLabel="Based on an older version"
        draft=""
        onDraftChange={() => { /* noop */ }}
        onPost={() => { /* noop */ }}
        onStartEdit={() => { /* noop */ }}
        onDeleteComment={() => { /* noop */ }}
      />
    </StoryFrame>
  ),
};

export const Editing: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <RecipeCommentsView
        comments={comments}
        editingCommentId="c1"
        editDraft="Doubled the paprika and added garlic."
        onEditDraftChange={() => { /* noop */ }}
        onCancelEdit={() => { /* noop */ }}
        onSaveEdit={() => { /* noop */ }}
      />
    </StoryFrame>
  ),
};

export const Empty: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <RecipeCommentsView
        comments={[]}
        draft=""
        onDraftChange={() => { /* noop */ }}
        onPost={() => { /* noop */ }}
      />
    </StoryFrame>
  ),
};

export const Loading: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <RecipeCommentsView comments={[]} loading />
    </StoryFrame>
  ),
};

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
function LoadingOverlayStory() {
  return (
    <StoryFrame variant="panel">
      <SkeletonOverlayFrame
        overlay={
          <RecipeCommentsView
                      comments={comments}
                      loading
                      staleHintLabel="Based on an older version"
                      draft=""
                      onDraftChange={() => { /* noop */ }}
                      onPost={() => { /* noop */ }}
                      onStartEdit={() => { /* noop */ }}
                      onDeleteComment={() => { /* noop */ }}
                    />
        }
      >
        <RecipeCommentsView
                  comments={comments}
                  staleHintLabel="Based on an older version"
                  draft=""
                  onDraftChange={() => { /* noop */ }}
                  onPost={() => { /* noop */ }}
                  onStartEdit={() => { /* noop */ }}
                  onDeleteComment={() => { /* noop */ }}
                />
      </SkeletonOverlayFrame>
    </StoryFrame>
  );
}

export const LoadingOverlay: Story = {
  render: () => <LoadingOverlayStory />,
};

export const SignedOut: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <RecipeCommentsView comments={comments} />
    </StoryFrame>
  ),
};
