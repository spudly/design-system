import type { Meta, StoryObj } from "@storybook/react";

import { MealPlanMoveTrigger, MealPlanPickerPanel } from "./MealPlanPickerPanel.js";

const meta: Meta<typeof MealPlanPickerPanel> = {
  title: "Widgets/Overlays & Disclosure/MealPlanPickerPanel",
  component: MealPlanPickerPanel,
  argTypes: {
    title: { control: "text" },
    closeLabel: { control: "text" },
    emptyMessage: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof MealPlanPickerPanel>;

export const EntryPicker: Story = {
  args: {
    title: "Add a recipe to Friday",
    searchText: "chicken",
    onSearchChange: () => { /* noop */ },
    searchPlaceholder: "Search recipes…",
    searchAccessibilityLabel: "Search recipes to add",
    options: [
      {
        id: "recipe:1",
        prefix: "Recipe · ",
        label: "Grilled chicken with roasted vegetables",
        accessibilityLabel: "Add Grilled chicken with roasted vegetables",
      },
      {
        id: "recipe:2",
        prefix: "Recipe · ",
        label: "Chicken tikka masala",
        accessibilityLabel: "Add Chicken tikka masala",
      },
    ],
    onSelect: () => { /* noop */ },
    onClose: () => { /* noop */ },
    closeAccessibilityLabel: "Cancel adding",
  },
};

export const EntryPickerSearching: Story = {
  args: {
    title: "Add a meal to Friday",
    searchText: "taco",
    onSearchChange: () => { /* noop */ },
    searchPlaceholder: "Search meals…",
    searchAccessibilityLabel: "Search meals to add",
    isSearching: true,
    options: [],
    onSelect: () => { /* noop */ },
    onClose: () => { /* noop */ },
    closeAccessibilityLabel: "Cancel adding",
  },
};

export const EntryPickerNoMatches: Story = {
  args: {
    title: "Add a recipe to Friday",
    searchText: "zzz",
    onSearchChange: () => { /* noop */ },
    searchPlaceholder: "Search recipes…",
    searchAccessibilityLabel: "Search recipes to add",
    options: [],
    emptyMessage: "No matches found.",
    onSelect: () => { /* noop */ },
    onClose: () => { /* noop */ },
    closeAccessibilityLabel: "Cancel adding",
  },
};

export const MovePickerEntries: Story = {
  args: {
    title: "Move to day…",
    options: [
      {
        id: "entry:1",
        label: "Grilled chicken",
        detail: " · Tuesday",
        accessibilityLabel: "Move Grilled chicken to another day",
      },
      {
        id: "entry:2",
        label: "Taco bowls",
        detail: " · Wednesday",
        accessibilityLabel: "Move Taco bowls to another day",
      },
    ],
    onSelect: () => { /* noop */ },
    onClose: () => { /* noop */ },
    closeAccessibilityLabel: "Cancel moving",
  },
};

export const MovePickerDays: Story = {
  args: {
    title: "Move “Grilled chicken” to…",
    options: [
      {
        id: "day:Monday",
        label: "Monday",
        accessibilityLabel: "Move Grilled chicken to Monday",
      },
      {
        id: "day:Tuesday",
        label: "Tuesday",
        suffix: " (current day)",
        disabled: true,
        accessibilityLabel: "Move Grilled chicken to Tuesday",
      },
      {
        id: "day:Friday",
        label: "Friday",
        accessibilityLabel: "Move Grilled chicken to Friday",
      },
    ],
    selectedValue: "day:Friday",
    onSelect: () => { /* noop */ },
    onClose: () => { /* noop */ },
    closeAccessibilityLabel: "Cancel moving",
  },
};

export const MovePickerEmpty: Story = {
  args: {
    title: "Move to day…",
    options: [],
    emptyMessage: "No entries to move.",
    onSelect: () => { /* noop */ },
    onClose: () => { /* noop */ },
    closeAccessibilityLabel: "Cancel moving",
  },
};

export const Closed: Story = {
  args: {
    open: false,
    title: "Add a recipe to Friday",
    options: [],
    onSelect: () => { /* noop */ },
    onClose: () => { /* noop */ },
  },
};

export const MoveTrigger: StoryObj<typeof MealPlanMoveTrigger> = {
  render: () => (
    <MealPlanMoveTrigger
      onPress={() => { /* noop */ }}
    />
  ),
};
