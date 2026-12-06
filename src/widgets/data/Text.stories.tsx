/* eslint-disable jsx-no-literals/no-literals -- story demo copy is not shipped UI, so it does not flow through the i18n voice system */
import type { Meta, StoryObj } from "@storybook/react";
import { YStack } from "tamagui";

import { Text } from "./Text.js";

const meta: Meta<typeof Text> = {
  title: "Widgets/Data Display/Text",
  component: Text,
  argTypes: {
    variant: {
      control: "select",
      options: [
        "heading",
        "title",
        "formTitle",
        "subheading",
        "body",
        "hint",
        "error",
        "label",
        "verse",
      ],
    },
  },
};

export default meta;
type Story = StoryObj<typeof Text>;

export const Heading: Story = {
  args: { variant: "heading", children: "Discover Recipes" },
};

export const Title: Story = {
  args: { variant: "title", children: "Weeknight favorites" },
};

export const FormTitle: Story = {
  args: { variant: "formTitle", children: "Import from text" },
};

export const Subheading: Story = {
  args: { variant: "subheading", children: "Verses in progress" },
};

export const Body: Story = {
  args: {
    variant: "body",
    children: "Tender chicken, garlic cream sauce with spinach & sun-dried tomatoes.",
  },
};

export const Label: Story = {
  args: { variant: "label", children: "Per serving" },
};

export const Hint: Story = {
  args: { variant: "hint", children: "Searching the built-in demo set…" },
};

export const Error: Story = {
  args: { variant: "error", children: "Something went wrong. Try again." },
};

export const Muted: Story = {
  args: { variant: "muted", children: "We'll send a reset link to your email." },
};

export const Success: Story = {
  args: { variant: "success", children: "Thanks — we got your feedback." },
};

export const Verse: Story = {
  args: {
    variant: "verse",
    children: "The LORD is my shepherd; I shall not want.",
  },
};

export const AllVariants: Story = {
  render: () => (
    <YStack gap={8}>
      <Text variant="heading">Heading</Text>
      <Text variant="title">Title</Text>
      <Text variant="formTitle">Form title</Text>
      <Text variant="subheading">Subheading</Text>
      <Text variant="body">Body text</Text>
      <Text variant="label">Section label</Text>
      <Text variant="hint">Hint text</Text>
      <Text variant="muted">Muted text</Text>
      <Text variant="error">Error text</Text>
      <Text variant="success">Success text</Text>
      <Text variant="verse">Verse text</Text>
    </YStack>
  ),
};
