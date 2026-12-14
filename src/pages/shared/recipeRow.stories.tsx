import type { Meta, StoryObj } from "@storybook/react";

import { Col } from "../../widgets/layout/Col.js";

import { RecipeRow, type RecipeRowItem } from "./recipeRow.js";

const meta: Meta<typeof RecipeRow> = {
  title: "Pages/Eciperay/recipeRow",
  component: RecipeRow,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof RecipeRow>;

const noop = () => {
  /* noop */
};

type RowStoryProps = {
  item: RecipeRowItem;
  onLogCookPress?: (recipeId: string) => void;
};

function rowStory(props: RowStoryProps): Story {
  return {
    render: () => (
      <Col maxWidth={430} p="l">
        <RecipeRow {...props} />
      </Col>
    ),
  };
}

export const Rated: Story = rowStory({
  item: {
    id: "tuscan-chicken",
    href: "/recipes/tuscan-chicken",
    title: "Tuscan Chicken",
    subtitle: "4 servings · 45 min",
    rating: 4,
  },
  onLogCookPress: noop,
});

export const SharedWithBadge: Story = rowStory({
  item: {
    id: "shared-soup",
    href: "/recipes/shared-soup",
    title: "Shared Soup",
    subtitle: "6 servings · 50 min",
    badgeLabel: "Shared with you",
    canLogCook: false,
  },
});

export const Unrated: Story = rowStory({
  item: {
    id: "garden-salad",
    href: "/recipes/garden-salad",
    title: "Garden Salad",
    subtitle: "2 servings · 15 min",
    rating: null,
  },
  onLogCookPress: noop,
});

/** No log-cook handler: the row is a plain link with no log-cook control. */
export const WithoutLogCook: Story = rowStory({
  item: {
    id: "wood-fired-pizza",
    href: "/recipes/wood-fired-pizza",
    title: "Wood-Fired Pizza",
    subtitle: "4 servings · 60 min",
  },
});
