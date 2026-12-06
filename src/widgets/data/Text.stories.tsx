import type { Meta, StoryObj } from "@storybook/react";
import { YStack } from "tamagui";

import { Text } from "./Text.js";

const headingCopy = "Heading";
const titleCopy = "Title";
const formTitleCopy = "Form title";
const subheadingCopy = "Subheading";
const bodyTextCopy = "Body text";
const sectionLabelCopy = "Section label";
const hintTextCopy = "Hint text";
const mutedTextCopy = "Muted text";
const errorTextCopy = "Error text";
const successTextCopy = "Success text";
const verseTextCopy = "Verse text";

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
      <Text variant="heading">{headingCopy}</Text>
      <Text variant="title">{titleCopy}</Text>
      <Text variant="formTitle">{formTitleCopy}</Text>
      <Text variant="subheading">{subheadingCopy}</Text>
      <Text variant="body">{bodyTextCopy}</Text>
      <Text variant="label">{sectionLabelCopy}</Text>
      <Text variant="hint">{hintTextCopy}</Text>
      <Text variant="muted">{mutedTextCopy}</Text>
      <Text variant="error">{errorTextCopy}</Text>
      <Text variant="success">{successTextCopy}</Text>
      <Text variant="verse">{verseTextCopy}</Text>
    </YStack>
  ),
};
