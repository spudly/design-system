import { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { StoryFrame } from "../shared/storyFrame.js";

import { RecipeTipsEditorView, type RecipeTipRow } from "./RecipeTipsEditorView.js";

const meta: Meta<typeof RecipeTipsEditorView> = {
  title: "Views/Eciperay/RecipeTipsEditorView",
  component: RecipeTipsEditorView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof RecipeTipsEditorView>;

const seedRows: RecipeTipRow[] = [
  { key: "rest", text: "Let the chicken rest 5 minutes before slicing." },
  { key: "cream", text: "Warm the cream before adding it so the sauce stays silky." },
  { key: "plates", text: "Warm the plates before serving." },
];

/**
 * Stateful harness: the editor is controlled, so the harness
 * plays the host's part — form state, row keys, and the
 * add / remove wiring the host folds intents into. Reordering
 * is the host's drag container's part: the editor renders the
 * DS grip per row (or the host's activator-wrapped grip
 * through `renderDragHandle`) and a drag crosses back as a
 * new rows array.
 */
function Harness({ initial }: { initial: RecipeTipRow[] }) {
  const [rows, setRows] = useState(initial);
  const nextKey = useRef(0);
  return (
    <RecipeTipsEditorView
      rows={rows}
      onTextChange={(key, value) => {
        setRows((prev) => prev.map((r) => (r.key === key ? { ...r, text: value } : r)));
      }}
      onRemove={(key) => {
        setRows((prev) => prev.filter((r) => r.key !== key));
      }}
      onAdd={() => {
        nextKey.current += 1;
        setRows((prev) => [...prev, { key: `added-${nextKey.current}`, text: "" }]);
      }}
    />
  );
}

/** The tips section as the recipe form renders it: three tips
 * with their drag grips and remove actions and the add action
 * in the label row. Reordering is by drag — there are no
 * move buttons. */
export const Default: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <Harness initial={seedRows} />
    </StoryFrame>
  ),
};

/** No tips yet: the empty line renders in place of rows; the
 * add action stays. */
export const Empty: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <Harness initial={[]} />
    </StoryFrame>
  ),
};

/** A single tip: its drag grip and remove action render. */
export const SingleTip: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <Harness initial={seedRows.slice(0, 1)} />
    </StoryFrame>
  ),
};

/** No intents bound: the rows render read-only, with no add
 * or remove actions. */
export const WithoutIntents: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <RecipeTipsEditorView rows={seedRows} />
    </StoryFrame>
  ),
};
