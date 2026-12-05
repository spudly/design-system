/**
 * Home fixture (#126): the page's copy crosses as props (the
 * strings are the app's content constants), and rows are
 * id-only view-models the host renders through its row slot.
 */
export const homeFixture = {
  title: "Eciperay",
  subtitle: "Your recipes, organized and ready to cook.",
  browseLabel: "Browse recipes",
  addLabel: "Add a recipe",
  sharedWithMeLabel: "Shared with me",
  recipesTitle: "Recently viewed",
  emptyMessage: "No recipes yet. Add your first recipe to get started.",
  recipes: [
    {
      id: "tuscan-chicken",
      href: "/recipes/tuscan-chicken",
      title: "Tuscan Chicken",
      subtitle: "4 servings · 45 min",
      rating: 4,
    },
    {
      id: "fudgy-brownies",
      href: "/recipes/fudgy-brownies",
      title: "Fudgy Brownies",
      subtitle: "12 servings · 35 min",
    },
  ],
};
