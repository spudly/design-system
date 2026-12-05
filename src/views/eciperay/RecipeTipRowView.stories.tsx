import type { Meta, StoryObj } from "@storybook/react";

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

/** A filled tip in the middle of its list: every action live. */
export const Default: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <RecipeTipRowView
        row={{ key: "cream", text: "Warm the cream before adding it so the sauce stays silky." }}
        index={1}
        onTextChange={noop}
        onMove={noop}
        onRemove={noop}
      />
    </StoryFrame>
  ),
};

/** The first row: its move-up action renders disabled. */
export const FirstRow: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <RecipeTipRowView
        row={{ key: "rest", text: "Let the chicken rest 5 minutes before slicing." }}
        index={0}
        canMoveUp={false}
        onTextChange={noop}
        onMove={noop}
        onRemove={noop}
      />
    </StoryFrame>
  ),
};

/** The last row: its move-down action renders disabled. */
export const LastRow: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <RecipeTipRowView
        row={{ key: "plates", text: "Warm the plates before serving." }}
        index={2}
        canMoveDown={false}
        onTextChange={noop}
        onMove={noop}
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
        canMoveUp={false}
        canMoveDown={false}
        onTextChange={noop}
        onMove={noop}
        onRemove={noop}
      />
    </StoryFrame>
  ),
};
