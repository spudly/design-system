/**
 * Shared story scaffolding for the sortable recipe list views
 * (#979 tranche 3): RecipeIngredientListView's and
 * RecipeInstructionListView's stories each carried a copy of
 * the controlled-rows harness — the host's form state, row
 * keys, add/remove wiring, and the host activator wrapping the
 * DS-rendered grip (#926) — plus the StoryFrame panel wrapper
 * around every story. The shared pieces live here once; each
 * story file keeps only its view, its seed rows, and the
 * row-shape-specific wiring (field change / body change, the
 * empty row, the reorder label).
 */
import { useRef, useState } from "react";
import type { ReactElement, ReactNode } from "react";

import { Button } from "../../widgets/actions/Button.js";
import { StoryFrame } from "../shared/storyFrame.js";

/** Controlled-rows state for a list story harness: the current
 * rows, the add/remove wiring, and a patch-one-row updater. */
export function useListStoryRows<Row extends { key: string }>(initial: Row[]) {
  const [rows, setRows] = useState(initial);
  const nextKey = useRef(0);
  return {
    rows,
    onRemove: (key: string) => {
      setRows((prev) => prev.filter((r) => r.key !== key));
    },
    onAdd: (makeRow: (key: string) => Row) => () => {
      nextKey.current += 1;
      const key = `added-${nextKey.current}`;
      setRows((prev) => [...prev, makeRow(key)]);
    },
    patchRow: (key: string, patch: Partial<Row>) => {
      setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));
    },
  };
}

/** The host activator wrapping the DS grip (#926): a Button
 * named for the row it reorders, carrying the grip as its child. */
export function hostDragHandleProps(labelFor: (index: number) => string) {
  return {
    renderDragHandle: (_row: unknown, index: number, grip: ReactNode) => (
      <Button
        variant="secondary"
        size="sm"
        accessibilityLabel={labelFor(index)}
        onPress={() => {
          /* noop */
        }}
      >
        {grip}
      </Button>
    ),
  };
}

/** The host's move-intent fold for a story harness: swap the
 * keyed row with its neighbour in the named direction, or
 * return the rows unchanged when the move cannot happen
 * (unknown key, or the boundary row moving outward). The
 * recipe form stories' move intents all fold this way. */
export function moveRow<Row extends { key: string }>(
  rows: Row[],
  key: string,
  direction: "up" | "down",
): Row[] {
  const at = rows.findIndex((r) => r.key === key);
  const swapWith = direction === "up" ? at - 1 : at + 1;
  if (at === -1 || swapWith < 0 || swapWith >= rows.length) {
    return rows;
  }
  const next = [...rows];
  const [moved] = next.splice(at, 1);
  if (moved) {
    next.splice(swapWith, 0, moved);
  }
  return next;
}

/** A story rendering its content inside the panel StoryFrame. */
function panelStory(children: ReactElement): { render: () => ReactElement } {
  return {
    render: () => <StoryFrame variant="panel">{children}</StoryFrame>,
  };
}

/**
 * The four stories both recipe list views share (#979 tranche
 * 4): the labeled list with host activators wrapping the DS
 * grip (#926), the same rows with the bare DS grip when no
 * `renderDragHandle` is supplied (#878), the empty list, and
 * the read-only rendering with no intents bound. `harness`
 * builds the controlled-rows harness element for a row set;
 * `readOnly` is the view rendered with no intents.
 */
export function recipeListStories<Row>(
  seedRows: Row[],
  harness: (initial: Row[], hostDragHandle: boolean) => ReactElement,
  readOnly: ReactElement,
) {
  return {
    Default: panelStory(harness(seedRows, true)),
    WithDefaultDragHandle: panelStory(harness(seedRows, false)),
    Empty: panelStory(harness([], true)),
    WithoutIntents: panelStory(readOnly),
  };
}
