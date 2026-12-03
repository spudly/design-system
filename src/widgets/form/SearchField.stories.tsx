import { useState, type ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { YStack } from "tamagui";

import { SearchField } from "./SearchField.js";

const meta: Meta<typeof SearchField> = {
  title: "Widgets/Form/SearchField",
  component: SearchField,
  argTypes: {
    label: { control: "text" },
    placeholder: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof SearchField>;

function SearchDemo(args: Partial<ComponentProps<typeof SearchField>>) {
  const [value, setValue] = useState("pasta");
  return (
    <YStack maxWidth={360}>
      <SearchField value={value} onChangeText={setValue} {...args} />
    </YStack>
  );
}

export const WithValue: Story = {
  render: (args) => <SearchDemo label="Search recipes" placeholder="Search recipes…" {...args} />,
};

export const Empty: Story = {
  render: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [value, setValue] = useState("");
    return (
      <YStack maxWidth={360}>
        <SearchField
          label="Search verses"
          placeholder="Search by reference or text…"
          value={value}
          onChangeText={setValue}
        />
      </YStack>
    );
  },
};

export const WithoutLabel: Story = {
  render: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [value, setValue] = useState("");
    return (
      <YStack maxWidth={360}>
        <SearchField
          aria-label="Search recipes"
          placeholder="Search recipes…"
          value={value}
          onChangeText={setValue}
        />
      </YStack>
    );
  },
};

export const WithError: Story = {
  render: () => {
    // eslint-disable-next-line react-hooks/rules-of-hooks -- Storybook mounts a story's render function as a component, so hooks here run under component rules; the rule cannot recognize anonymous render functions
    const [value, setValue] = useState("");
    return (
      <YStack maxWidth={360}>
        <SearchField
          label="Search recipes"
          placeholder="Search recipes…"
          value={value}
          onChangeText={setValue}
          error="Enter a search term."
        />
      </YStack>
    );
  },
};

/** With search-syntax help (#973): the in-field help trigger on
 * the field's right side opens the SearchHelpPopover. */
export const WithSearchHelp: Story = {
  render: () => (
    <SearchDemo
      label="Search recipes"
      placeholder="Search recipes…"
      searchHelp={{
        label: "Search syntax",
        title: "Search syntax",
        intro: "Combine these in the search field to narrow results.",
        entries: [
          { syntax: "title:", description: "Match words in the title, e.g. title:soup." },
          { syntax: "ingredient:", description: "Match recipes using an ingredient." },
          { syntax: "tag:", description: "Match a tag." },
          { syntax: '"quoted phrase"', description: "Match the exact phrase." },
          { syntax: "-ingredient:", description: "Exclude recipes using an ingredient." },
          { syntax: "calories:<600", description: "Match under a calorie limit." },
          { syntax: "satiety:>4", description: "Match above a satiety score." },
          { syntax: "sort:rating", description: "Sort the results, e.g. sort:rating or sort:newest." },
        ],
      }}
    />
  ),
};
