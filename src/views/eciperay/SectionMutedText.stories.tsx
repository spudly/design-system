import type { Meta, StoryObj } from "@storybook/react";

import { SectionMutedText } from "./SectionMutedText.js";

const meta: Meta<typeof SectionMutedText> = {
  title: "Views/Eciperay/SectionMutedText",
  component: SectionMutedText,
  globals: { theme: "light_warmHarvest" },
  argTypes: {
    loading: { control: "boolean" },
    text: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof SectionMutedText>;

export const Default: Story = {
  args: { loading: false, text: "Your data, yours to take with you or delete." },
};

/** While loading, the two-line skeleton bone stands in for the copy so nothing below shifts. */
export const Loading: Story = {
  args: { loading: true, text: "Your data, yours to take with you or delete." },
};
