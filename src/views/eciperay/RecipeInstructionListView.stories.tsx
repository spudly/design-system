import type { Meta, StoryObj } from "@storybook/react";

import { StoryFrame } from "../shared/storyFrame.js";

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
      onTitleChange={(key, value) => {
        patchRow(key, { title: value });
      }}
      onRemove={onRemove}
      onAdd={onAdd((key) => ({ key, body: "" }))}
      onAddHeading={onAdd((key) => ({ key, kind: "heading" as const, body: "" }))}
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

/** Sectioned instructions (#1081): heading rows render as
 * section headers, steps keep continuous numbers that skip
 * headings (1, 2, then 3 under the next section), a step
 * carries a title, and the add-heading action sits beside
 * add-step in the label row. */
export const Sectioned: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <Harness
        initial={[
          { key: "crust-h", kind: "heading", body: "For the crust" },
          {
            key: "mix",
            title: "Mix the dough",
            body: "Whisk the flour and salt, then cut in the butter.",
          },
          { key: "chill", body: "Chill the dough for 30 minutes." },
          { key: "filling-h", kind: "heading", body: "For the filling" },
          {
            key: "bake",
            title: "Bake",
            body: "Fill and bake at 375°F for 25 minutes, until golden.",
          },
        ]}
      />
    </StoryFrame>
  ),
};
