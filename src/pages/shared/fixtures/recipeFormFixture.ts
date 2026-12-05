/**
 * Recipe form fixtures (#124): the option sets are app data in
 * production (the tags query is the app's);
 * here they are written out literally, mirroring the app form's
 * content for the same recipe as recipeDetailFixture.
 */
export const recipeFormFixture = {
  title: "Creamy Tuscan Garlic Chicken",
  description:
    "A one-pan weeknight chicken in a garlic cream sauce with sun-dried tomatoes and spinach.",
  servings: "4",
  prepTimeMin: "15",
  cookTimeMin: "25",
  // No scheme: the fixtures file bans external URLs outright
  // (pageStories.test) — the value is inert field text here.
  sourceUrl: "example.com/recipes/tuscan-garlic-chicken",
  tagOptions: [
    { value: "dinner", label: "Dinner" },
    { value: "chicken", label: "Chicken" },
    { value: "one-pan", label: "One pan" },
    { value: "weeknight", label: "Weeknight" },
  ],
  tagIds: ["dinner", "chicken", "one-pan"],
};
