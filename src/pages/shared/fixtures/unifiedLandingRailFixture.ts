import {
  storyImageLandingRailChicken,
  storyImageLandingRailPizza,
} from "../../../storyFixtures.js";

/**
 * Unified landing fixture (#1002): the shared public
 * recipe rail both variants render. Rail items are
 * data-shaped like the host's
 * PublicRecipeDiscoveryItem, server-ordered rating-first.
 */
export const unifiedLandingRailFixture = {
  recipeRailTitle: "From the community",
  recipeRailEmptyMessage: "No public recipes yet — check back soon.",
  recipeRail: [
    {
      id: "tuscan-chicken",
      slug: "tuscan-chicken",
      title: "Tuscan Chicken",
      imageUrl: storyImageLandingRailChicken,
      communityRating: 4.8,
      authorDisplayName: "Maria",
      href: "/recipe/tuscan-chicken/tuscan-chicken",
    },
    {
      id: "wood-fired-pizza",
      slug: "wood-fired-pizza",
      title: "Wood-Fired Pizza",
      imageUrl: storyImageLandingRailPizza,
      communityRating: 4.5,
      authorDisplayName: "Jordan",
      href: "/recipe/wood-fired-pizza/wood-fired-pizza",
    },
  ],
};
