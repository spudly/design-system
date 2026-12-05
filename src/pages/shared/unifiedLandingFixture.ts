import { unifiedLandingFeaturesFixture } from "./unifiedLandingFeaturesFixture.js";
import { unifiedLandingRailFixture } from "./unifiedLandingRailFixture.js";

/**
 * Unified landing fixture (#1002): the shared rail + the
 * feature showcases both variants render, plus each
 * variant's lead data.
 */
export const unifiedLandingSharedFixture = {
  ...unifiedLandingRailFixture,
  ...unifiedLandingFeaturesFixture,
};

export const unifiedLandingGuestFixture = {
  variant: "guest" as const,
  heroTitle: "Your recipes, organized and ready to cook",
  heroSubtitle:
    "Save recipes from anywhere, make them your own, and plan the week around them — all in one place, ready when you are.",
  signInCta: { label: "Sign in", href: "/signin" },
  signUpCta: { label: "Sign up free", href: "/signup" },
};

export const unifiedLandingSignedInFixture = {
  variant: "signed-in" as const,
  title: "Welcome back",
  subtitle: "Pick up where you left off.",
  todaysMealPlanTitle: "Today's meal plan",
  todaysMealPlan: {
    planTitle: "Weeknight plan",
    entries: [
      { id: "entry-1", title: "Tuscan Chicken", subtitle: "Dinner", href: "/recipes/tuscan-chicken" },
      { id: "entry-2", title: "Fudgy Brownies", subtitle: "Dessert", href: "/recipes/fudgy-brownies" },
    ],
  },
  recentTitle: "Recently viewed",
  recentEmptyMessage: "No recipes yet. Add your first recipe to get started.",
  recentRecipes: [
    {
      id: "tuscan-chicken",
      href: "/recipes/tuscan-chicken",
      title: "Tuscan Chicken",
      subtitle: "4 servings · 45 min",
      rating: 4,
    },
  ],
};
