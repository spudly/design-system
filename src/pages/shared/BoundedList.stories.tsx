import type { Meta, StoryObj } from "@storybook/react";

import { Text } from "../../widgets/data/Text.js";
import { StoryFrame } from "../../views/shared/storyFrame.js";

import { BoundedList } from "./BoundedList.js";

const meta: Meta = {
  title: "Pages/Eciperay/BoundedList",
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj;

const ROWS = ["Tuscan Chicken", "Fudgy Brownies", "Wood-Fired Pizza", "Garden Salad"] as const;

/**
 * The shared bounded FlatList (#119) inside the phone StoryFrame:
 * the frame supplies the fixed height the list bounds to, exactly
 * as the fixed page shells bound it in the app.
 */
export const Default: Story = {
  render: () => (
    <StoryFrame variant="phone">
      <BoundedList
        data={ROWS}
        keyExtractor={(item) => item}
        renderItem={({ item }) => <Text>{item}</Text>}
      />
    </StoryFrame>
  ),
};

export const PageInsetMediumSeparator: Story = {
  render: () => (
    <StoryFrame variant="phone">
      <BoundedList
        data={ROWS}
        keyExtractor={(item) => item}
        renderItem={({ item }) => <Text>{item}</Text>}
        separator="md"
        contentInset="page"
      />
    </StoryFrame>
  ),
};

export const Empty: Story = {
  render: () => (
    <StoryFrame variant="phone">
      <BoundedList
        data={[] as readonly string[]}
        keyExtractor={(item) => item}
        renderItem={({ item }) => <Text>{item}</Text>}
        ListEmptyComponent={<Text>No rows yet</Text>}
      />
    </StoryFrame>
  ),
};
