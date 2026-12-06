/* eslint-disable max-lines -- single component's story catalog is one cohesive demo unit; splitting it across files would scatter the stories Chromatic and reviewers browse together (#902 T4) */
import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { XStack } from "tamagui";

import { tagColorNames } from "../../themes/tagColors.js";

import { Badge } from "./Badge.js";

const weeknightCopy = "Weeknight";
const comfortFoodCopy = "Comfort food";
const neutralCopy = "Neutral";
const infoCopy = "Info";
const successCopy = "Success";
const warningCopy = "Warning";
const dangerCopy = "Danger";
const masteryCopy = "Mastery";
const accentCopy = "Accent";

const meta: Meta<typeof Badge> = {
  title: "Widgets/Data Display/Badge",
  component: Badge,
  argTypes: {
    tone: {
      control: "select",
      options: ["neutral", "info", "success", "warning", "danger", "mastery", "accent"],
    },
    color: { control: "select", options: [...tagColorNames] },
    selected: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof Badge>;

export const Neutral: Story = {
  args: { tone: "neutral", children: "Learning" },
};

export const Info: Story = {
  args: { tone: "info", children: "Syncing" },
};

export const Success: Story = {
  args: { tone: "success", children: "Memorized" },
};

export const Warning: Story = {
  args: { tone: "warning", children: "Due soon" },
};

export const Danger: Story = {
  args: { tone: "danger", children: "Overdue" },
};

export const Mastery: Story = {
  args: { tone: "mastery", children: "Memorized" },
};

export const Accent: Story = {
  args: { tone: "accent", children: "Shared with you" },
};

export const ColoredTag: Story = {
  args: { color: "indigo", children: "Weeknight" },
};

export const ColoredTags: Story = {
  render: () => (
    <XStack gap={8}>
      <Badge color="indigo">{weeknightCopy}</Badge>
      <Badge color="amber">{comfortFoodCopy}</Badge>
    </XStack>
  ),
};

export const AllTones: Story = {
  render: () => (
    <XStack gap={8}>
      <Badge tone="neutral">{neutralCopy}</Badge>
      <Badge tone="info">{infoCopy}</Badge>
      <Badge tone="success">{successCopy}</Badge>
      <Badge tone="warning">{warningCopy}</Badge>
      <Badge tone="danger">{dangerCopy}</Badge>
      <Badge tone="mastery">{masteryCopy}</Badge>
      <Badge tone="accent">{accentCopy}</Badge>
    </XStack>
  ),
};

export const Selected: Story = {
  args: { selected: true, onPress: () => { /* noop */ }, children: "Weeknight" },
};

export const SelectableDisabled: Story = {
  render: function SelectableDisabledStory() {
    const [selected, setSelected] = useState(true);
    // The handler is live on purpose: if a disabled badge ever
    // activated, the selection would visibly flip — inertness is
    // demonstrated, not just asserted.
    return (
      <Badge
        selected={selected}
        disabled
        onPress={() => {
          setSelected((current) => !current);
        }}
      >
        {weeknightCopy}
      </Badge>
    );
  },
};

export const Removable: Story = {
  render: function RemovableStory() {
    const [values, setValues] = useState<string[]>([
      "Weeknight",
      "Comfort food",
      "Freezer friendly",
    ]);
    return (
      <XStack gap={8}>
        {values.map((label) => (
          <Badge
            key={label}
            onRemove={() => {
              setValues((current) => current.filter((value) => value !== label));
            }}
          >
            {label}
          </Badge>
        ))}
      </XStack>
    );
  },
};

export const RemovableDisabled: Story = {
  render: function RemovableDisabledStory() {
    const [values, setValues] = useState<string[]>(["Weeknight"]);
    // The handler is live on purpose: if a disabled chip's × ever
    // activated, the chip would visibly disappear — inertness is
    // demonstrated, not just asserted.
    return (
      <XStack gap={8}>
        {values.map((label) => (
          <Badge
            key={label}
            disabled
            onRemove={() => {
              setValues((current) => current.filter((value) => value !== label));
            }}
          >
            {label}
          </Badge>
        ))}
      </XStack>
    );
  },
};

export const Selectable: Story = {
  render: function SelectableStory() {
    const [values, setValues] = useState<string[]>(["weeknight"]);
    const options = [
      { value: "weeknight", label: "Weeknight" },
      { value: "comfort", label: "Comfort food" },
      { value: "freezer", label: "Freezer friendly" },
    ];
    return (
      <XStack gap={8}>
        {options.map((option) => (
          <Badge
            key={option.value}
            selected={values.includes(option.value)}
            onPress={() => {
              setValues((current) =>
                current.includes(option.value)
                  ? current.filter((value) => value !== option.value)
                  : [...current, option.value],
              );
            }}
          >
            {option.label}
          </Badge>
        ))}
      </XStack>
    );
  },
};
