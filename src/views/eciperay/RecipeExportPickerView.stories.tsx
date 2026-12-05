import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { StoryFrame, StoryLoadingOverlay } from "../shared/storyFrame.js";

import { RecipeExportPickerView } from "./RecipeExportPickerView.js";

const meta: Meta<typeof RecipeExportPickerView> = {
  title: "Views/Eciperay/RecipeExportPickerView",
  component: RecipeExportPickerView,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof RecipeExportPickerView>;

type PickerProps = ComponentProps<typeof RecipeExportPickerView>;

const items = [
  { id: "r1", label: "Skillet Chicken" },
  { id: "r2", label: "First Soup" },
  { id: "r3", label: "Garden Salad" },
];

const basePicker: PickerProps = {
  search: "",
  onSearchChange: () => { /* noop */ },
  items,
  selectedIds: ["r1", "r3"],
  onToggle: () => { /* noop */ },
  onSelectAll: () => { /* noop */ },
  onClearSelection: () => { /* noop */ },
  onExport: () => { /* noop */ },
  exportLabel: "Export selected (2)",
};

function pickerStory(extra?: Partial<PickerProps>): Story {
  return {
    render: () => (
      <StoryFrame variant="panel">
        <RecipeExportPickerView {...basePicker} {...extra} />
      </StoryFrame>
    ),
  };
}

export const WithSelection: Story = pickerStory();

export const Loading: Story = pickerStory({
  items: [],
  selectedIds: [],
  loading: true,
  exportLabel: "Export selected (0)",
});

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <StoryFrame variant="panel">
      <StoryLoadingOverlay overlay={<RecipeExportPickerView {...basePicker} loading />}>
        <RecipeExportPickerView {...basePicker} />
      </StoryLoadingOverlay>
    </StoryFrame>
  ),
};
