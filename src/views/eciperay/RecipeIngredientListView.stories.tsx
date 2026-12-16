import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { hostDragHandleProps, recipeListStories, useListStoryRows } from "./recipeListStory.js";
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
      onAddHeading={onAdd((key) => ({
        key,
        kind: "heading" as const,
        quantity: "",
        unit: "",
        name: "",
      }))}
      {...(hostDragHandle ? hostDragHandleProps((index) => `Reorder ingredient ${index + 1}`) : {})}
    />
  );
}

const listStories = recipeListStories(
  seedRows,
  (initial, hostDragHandle) => <Harness initial={initial} hostDragHandle={hostDragHandle} />,
  <RecipeIngredientListView rows={seedRows} />,
);

export const Default: Story = listStories.Default;
export const WithDefaultDragHandle: Story = listStories.WithDefaultDragHandle;
export const Empty: Story = listStories.Empty;
export const WithoutIntents: Story = listStories.WithoutIntents;

/** Reference rows + picker (#1234): a recipe-reference row
 * (component title + reference-servings amount) among the
 * ingredient rows, the + Add recipe action in the label row,
 * and the reference picker open below the rows — picking a
 * candidate appends its reference row and closes the picker,
 * as a host would. */
function ReferenceHarness() {
  const initial: RecipeIngredientRow[] = [
    ...seedRows,
    { key: "ranch", kind: "recipe", quantity: "2", unit: "", name: "Yogurt Ranch Dressing" },
  ];
  const { rows, onRemove, patchRow, onAdd } = useListStoryRows(initial);
  const [search, setSearch] = useState("");
  const [isPickerOpen, setIsPickerOpen] = useState(true);
  const query = search.trim().toLowerCase();
  const allCandidates = [
    { id: "gravy", title: "Pan Gravy", detail: "Makes 2 servings" },
    { id: "crumbs", title: "Seasoned Breadcrumbs" },
  ];
  const candidates = allCandidates.filter(
    (option) => !query || option.title.toLowerCase().includes(query),
  );
  return (
    <RecipeIngredientListView
      rows={rows}
      onFieldChange={(key: string, field: RecipeIngredientField, value: string) => {
        patchRow(key, { [field]: value });
      }}
      onRemove={onRemove}
      onAddRecipeReference={() => {
        setIsPickerOpen(true);
      }}
      referencePicker={
        isPickerOpen
          ? {
              search,
              onSearchChange: setSearch,
              options: candidates,
              onSelect: (optionId: string) => {
                const picked = allCandidates.find((option) => option.id === optionId);
                if (picked) {
                  onAdd((key) => ({
                    key,
                    kind: "recipe" as const,
                    quantity: "1",
                    unit: "",
                    name: picked.title,
                  }))();
                }
                setIsPickerOpen(false);
              },
            }
          : null
      }
    />
  );
}

export const WithReferencePicker: Story = {
  render: () => <ReferenceHarness />,
};
