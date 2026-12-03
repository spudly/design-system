import type { Meta, StoryObj } from "@storybook/react";

import { Snackbar } from "./Snackbar.js";

const meta: Meta<typeof Snackbar> = {
  title: "Widgets/Feedback & Loading/Snackbar",
  component: Snackbar,
  argTypes: {
    message: { control: "text" },
    actionLabel: { control: "text" },
    dismissLabel: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof Snackbar>;

export const Default: Story = {
  args: {
    message: "Meal moved to Friday dinner.",
    actionLabel: "Undo",
    onAction: () => { /* noop */ },
    actionAccessibilityLabel: "Undo the last meal plan edit",
    dismissLabel: "Dismiss",
    onDismiss: () => { /* noop */ },
    dismissAccessibilityLabel: "Dismiss the undo message",
  },
};

export const ActionOnly: Story = {
  args: {
    message: "Meal removed from the plan.",
    actionLabel: "Undo",
    onAction: () => { /* noop */ },
    actionAccessibilityLabel: "Undo the last meal plan edit",
  },
};

export const LongMessage: Story = {
  args: {
    message:
      "Grilled chicken with roasted vegetables moved from Tuesday dinner to Thursday dinner on the family meal plan.",
    actionLabel: "Undo",
    onAction: () => { /* noop */ },
    actionAccessibilityLabel: "Undo the last meal plan edit",
    dismissLabel: "Dismiss",
    onDismiss: () => { /* noop */ },
    dismissAccessibilityLabel: "Dismiss the undo message",
  },
};

export const Closed: Story = {
  args: {
    open: false,
    message: "Meal moved to Friday dinner.",
    actionLabel: "Undo",
    onAction: () => { /* noop */ },
    dismissLabel: "Dismiss",
    onDismiss: () => { /* noop */ },
  },
};
