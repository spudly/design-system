import type { Meta, StoryObj } from "@storybook/react";

import { hostDragHandleProps, panelStory, useListStoryRows } from "./recipeListStory.js";
import {
  RecipeInstructionListView,
  type RecipeInstructionRow,
} from "./RecipeInstructionListView.js";

const meta: Meta<typeof RecipeInstructionListView> = {
  title: "Views/Eciperay/RecipeInstructionListView",
  component: RecipeInstructionListView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof RecipeInstructionListView>;

const seedRows: RecipeInstructionRow[] = [
  { key: "sear", body: "Season the chicken and sear in a large skillet until golden." },
  { key: "simmer", body: "Pour in the cream and simmer gently until the sauce thickens." },
];

/** Stateful harness: the list is controlled, so the harness
 * plays the host's part (form state, row keys, add/remove).
 * `hostDragHandle` binds a host activator wrapping the
 * DS-rendered grip the view passes it (#926); without it
 * the list renders the bare DS grip (#878). */
function Harness({
  initial,
  hostDragHandle = true,
}: {
  initial: RecipeInstructionRow[];
  hostDragHandle?: boolean;
}) {
  const { rows, onRemove, onAdd, patchRow } = useListStoryRows(initial);
  return (
    <RecipeInstructionListView
      rows={rows}
      onBodyChange={(key, value) => {
        patchRow(key, { body: value });
      }}
      onRemove={onRemove}
      onAdd={onAdd((key) => ({ key, body: "" }))}
      {...(hostDragHandle
        ? hostDragHandleProps((index) => `Reorder step ${index + 1}`)
        : {})}
    />
  );
}

/** The labeled list: numbered steps with host activators
 * wrapping the DS grip (#926), the add action in the label row. */
export const Default: Story = panelStory(<Harness initial={seedRows} />);

/** No `renderDragHandle` supplied: every row renders the
 * design system's own drag-handle grip (#878) — hosts keep
 * only the drag behavior, not the handle visual. */
export const WithDefaultDragHandle: Story = panelStory(
  <Harness initial={seedRows} hostDragHandle={false} />,
);

/** No rows: the empty line renders; the add action stays. */
export const Empty: Story = panelStory(<Harness initial={[]} />);

/** No intents bound: no add or remove actions — a
 * read-only-order rendering of the same steps, with the
 * default DS grip on each row. */
export const WithoutIntents: Story = panelStory(<RecipeInstructionListView rows={seedRows} />);
