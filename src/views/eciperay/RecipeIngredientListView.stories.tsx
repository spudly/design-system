import type { Meta, StoryObj } from "@storybook/react";

import { hostDragHandleProps, panelStory, useListStoryRows } from "./recipeListStory.js";
import {
  RecipeIngredientListView,
  type RecipeIngredientField,
  type RecipeIngredientRow,
} from "./RecipeIngredientListView.js";

const meta: Meta<typeof RecipeIngredientListView> = {
  title: "Views/Eciperay/RecipeIngredientListView",
  component: RecipeIngredientListView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof RecipeIngredientListView>;

const seedRows: RecipeIngredientRow[] = [
  { key: "chicken", quantity: "1 1/2", unit: "lb", name: "Chicken breasts" },
  { key: "garlic", quantity: "4", unit: "", name: "Garlic cloves" },
  { key: "cream", quantity: "1", unit: "cup", name: "Heavy cream" },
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
  initial: RecipeIngredientRow[];
  hostDragHandle?: boolean;
}) {
  const { rows, onRemove, onAdd, patchRow } = useListStoryRows(initial);
  return (
    <RecipeIngredientListView
      rows={rows}
      onFieldChange={(key: string, field: RecipeIngredientField, value: string) => {
        patchRow(key, { [field]: value });
      }}
      onRemove={onRemove}
      onAdd={onAdd((key) => ({ key, quantity: "", unit: "", name: "" }))}
      {...(hostDragHandle
        ? hostDragHandleProps((index) => `Reorder ingredient ${index + 1}`)
        : {})}
    />
  );
}

/** The labeled list: rows with host activators wrapping
 * the DS grip (#926), the add action in the label row. */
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
 * read-only-order rendering of the same rows, with the
 * default DS grip on each row. */
export const WithoutIntents: Story = panelStory(<RecipeIngredientListView rows={seedRows} />);
