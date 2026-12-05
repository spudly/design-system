import { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { StoryFrame } from "../shared/storyFrame.js";

import {
  RecipeTipsEditorView,
  type RecipeTipMoveDirection,
  type RecipeTipRow,
} from "./RecipeTipsEditorView.js";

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
 * add / move / remove wiring the host folds intents into.
 */
function Harness({ initial }: { initial: RecipeTipRow[] }) {
  const [rows, setRows] = useState(initial);
  const nextKey = useRef(0);
  const onMove = (key: string, direction: RecipeTipMoveDirection) => {
    setRows((prev) => {
      const at = prev.findIndex((r) => r.key === key);
      const swapWith = direction === "up" ? at - 1 : at + 1;
      if (at === -1 || swapWith < 0 || swapWith >= prev.length) {
        return prev;
      }
      const next = [...prev];
      const [moved] = next.splice(at, 1);
      if (moved) {
        next.splice(swapWith, 0, moved);
      }
      return next;
    });
  };
  return (
    <RecipeTipsEditorView
      rows={rows}
      onTextChange={(key, value) => {
        setRows((prev) => prev.map((r) => (r.key === key ? { ...r, text: value } : r)));
      }}
      onMove={onMove}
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
 * with their move and remove actions and the add action in the
 * label row. The first row's Move up and the last row's Move
 * down render disabled. */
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

/** A single tip: both of its move actions render disabled —
 * there is nowhere for it to move. */
export const SingleTip: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <Harness initial={seedRows.slice(0, 1)} />
    </StoryFrame>
  ),
};

/** No intents bound: the rows render read-only, with no add,
 * move, or remove actions. */
export const WithoutIntents: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <RecipeTipsEditorView rows={seedRows} />
    </StoryFrame>
  ),
};
