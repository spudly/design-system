import type { Meta, StoryObj } from "@storybook/react";

import { hostDragHandleProps, recipeListStories, useListStoryRows } from "./recipeListStory.js";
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
      {...(hostDragHandle ? hostDragHandleProps((index) => `Reorder step ${index + 1}`) : {})}
    />
  );
}

const listStories = recipeListStories(
  seedRows,
  (initial, hostDragHandle) => <Harness initial={initial} hostDragHandle={hostDragHandle} />,
  <RecipeInstructionListView rows={seedRows} />,
);

export const Default: Story = listStories.Default;
export const WithDefaultDragHandle: Story = listStories.WithDefaultDragHandle;
export const Empty: Story = listStories.Empty;
export const WithoutIntents: Story = listStories.WithoutIntents;
