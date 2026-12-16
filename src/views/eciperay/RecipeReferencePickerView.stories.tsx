import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { StoryFrame } from "../shared/storyFrame.js";

import {
  RecipeReferencePickerView,
  type RecipeReferencePickerOption,
} from "./RecipeReferencePickerView.js";

const meta: Meta<typeof RecipeReferencePickerView> = {
  title: "Views/Eciperay/RecipeReferencePickerView",
  component: RecipeReferencePickerView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof RecipeReferencePickerView>;

const candidates: RecipeReferencePickerOption[] = [
  { id: "ranch", title: "Yogurt Ranch Dressing", detail: "Makes 4 servings" },
  { id: "gravy", title: "Pan Gravy", detail: "Makes 2 servings" },
  { id: "crumbs", title: "Seasoned Breadcrumbs" },
];

/** Stateful harness: the picker is controlled, so the harness
 * plays the host's part — it holds the search text and filters
 * the candidates by it, as a host's candidate query would. */
function Harness({ initialOptions }: { initialOptions: RecipeReferencePickerOption[] }) {
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const options = query
    ? initialOptions.filter((option) => option.title.toLowerCase().includes(query))
    : initialOptions;
  return (
    <RecipeReferencePickerView
      search={search}
      onSearchChange={setSearch}
      options={options}
      onSelect={() => {
        /* noop: the host appends its reference row */
      }}
    />
  );
}

export const Default: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <Harness initialOptions={candidates} />
    </StoryFrame>
  ),
};

export const Empty: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <Harness initialOptions={[]} />
    </StoryFrame>
  ),
};
