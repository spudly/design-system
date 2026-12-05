export const mealPlanFormFixture = {
  title: "Week of October 19",
  notes: "School nights need the fast recipes.",
  startsOn: "2026-10-19",
  endsOn: "2026-10-25",
  entryOptions: [
    { key: "meal:sunday-dinner", kind: "meal" as const, title: "Sunday Chicken Dinner" },
    { key: "meal:taco-night", kind: "meal" as const, title: "Taco Night" },
    {
      key: "recipe:tuscan-chicken",
      kind: "recipe" as const,
      title: "Creamy Tuscan Garlic Chicken",
      recipeId: "tuscan-chicken",
      servings: 4,
    },
    {
      key: "recipe:stuffed-peppers",
      kind: "recipe" as const,
      title: "Classic Stuffed Peppers",
      recipeId: "stuffed-peppers",
      servings: 6,
    },
  ],
  // The story's search state (#383): "taco" matches the
  // unselected Taco Night meal in entryOptions above, which
  // the story filters by the search text to stand in for the
  // host's server-side search.
  searchText: "taco",
  selectedEntries: [
    { key: "meal:sunday-dinner", kind: "meal" as const, title: "Sunday Chicken Dinner" },
    {
      key: "recipe:tuscan-chicken",
      kind: "recipe" as const,
      title: "Creamy Tuscan Garlic Chicken",
      recipeId: "tuscan-chicken",
      servings: 4,
    },
    {
      key: "recipe:stuffed-peppers",
      kind: "recipe" as const,
      title: "Classic Stuffed Peppers",
      recipeId: "stuffed-peppers",
      servings: 6,
    },
  ],
  quantityByKey: {
    "meal:sunday-dinner": 1,
    "recipe:tuscan-chicken": 2,
    "recipe:stuffed-peppers": 1,
  },
  servingsByRecipeId: { "tuscan-chicken": 6, "stuffed-peppers": 6 },
  // Servings to eat (#659): the Tuscan chicken's eat equals its
  // cook (6 = 6, the equal case) and the stuffed peppers' eat
  // diverges from their cook (3 to eat of 6 to cook, the
  // divergent case).
  servingsToEatByRecipeId: { "tuscan-chicken": 6, "stuffed-peppers": 3 },
  // Per-entry day (#673): the Sunday dinner and the Tuscan
  // chicken carry a set day, and the stuffed peppers are
  // deliberately left unset — the set and no-day cases.
  dayByKey: { "meal:sunday-dinner": "2026-10-19", "recipe:tuscan-chicken": "2026-10-20" },
};
