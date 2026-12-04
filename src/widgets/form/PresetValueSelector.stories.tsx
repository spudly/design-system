import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { YStack } from "tamagui";

import { PresetValueSelector } from "./PresetValueSelector.js";

const meta: Meta<typeof PresetValueSelector> = {
  title: "Widgets/Form/PresetValueSelector",
  component: PresetValueSelector,
};

export default meta;
type Story = StoryObj<typeof PresetValueSelector>;

const SCALE_OPTIONS = [
  { value: "0.5", label: "½×" },
  { value: "1", label: "1×" },
  { value: "2", label: "2×" },
  { value: "3", label: "3×" },
];

/** Shared scale-selector story shell (#979 tranche 2): stateful value plus the story's extra props. */
function ScaleStory({
  initialValue,
  disabled = false,
  error,
}: {
  initialValue: string;
  disabled?: boolean;
  error?: string;
}) {
  const [value, setValue] = useState(initialValue);
  return (
    <YStack maxWidth={430} padding="$4">
      <PresetValueSelector
        label="Scale"
        options={SCALE_OPTIONS}
        value={value}
        onChange={setValue}
        customLabel="Custom"
        customAccessibilityLabel="Custom scale"
        formatCustomValue={(custom) => `${custom}×`}
        disabled={disabled}
        {...(error === undefined ? {} : { error })}
      />
    </YStack>
  );
}

export const Default: Story = { render: () => <ScaleStory initialValue="1" /> };

export const CustomSelected: Story = { render: () => <ScaleStory initialValue="2.5" /> };

export const Disabled: Story = { render: () => <ScaleStory initialValue="1" disabled /> };

export const WithError: Story = {
  render: () => <ScaleStory initialValue="1" error="Choose a scale." />,
};
