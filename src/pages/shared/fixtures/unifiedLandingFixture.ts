import {
  storyImageLandingCookMode,
  storyImageLandingImport,
  storyImageLandingMealPlanning,
  storyImageLandingMcp,
  storyImageLandingRailChicken,
  storyImageLandingRailPizza,
  storyImageLandingTweak,
} from "../../../storyFixtures.js";

/**
 * Unified landing fixture (#1002): the shared rail + the
 * feature showcases both variants render (one `features`
 * array, in render order), plus each variant's lead data. Rail items are data-shaped like the host's
 * PublicRecipeDiscoveryItem, server-ordered rating-first.
 */
export const unifiedLandingSharedFixture = {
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
  featuresTitle: "Everything you need to cook",
  features: [
    {
    title: "Tweak",
    description:
      "Love a recipe but need it to fit your life? Tell me what to change — in plain words — and I'll rewrite the recipe for you: ingredients, amounts, and steps, all adjusted together, saved as your own version alongside the original.",
    detail:
      "Most recipe apps make you do the math in the margins. I keep the original untouched and hand you a clean, complete copy that already reflects your change, so the version you cook from is the version you meant.",
    imageUrl: storyImageLandingTweak,
    imageAlt: "Ingredients and a recipe laid out on a kitchen counter",
    href: "/ai-tweak",
    ctaLabel: "Tweak a recipe",
    examplesTitle: "Ask in your own words",
    examples: [
      {
        label: "Make it low-carb",
        prompt: "Create a low-carb version of this recipe",
        result:
          "Done — I swapped the pasta for zucchini noodles, cut the sugar, and rebalanced the sauce. Your new version is saved as “Tuscan Chicken (low-carb)” — the original is unchanged.",
      },
      {
        label: "Give it some heat",
        prompt: "This recipe is a bit bland. Increase the seasonings and give it a little heat",
        result:
          "Done — I doubled the garlic and smoked paprika, added red-pepper flakes and a pinch of cayenne, and noted where to taste and adjust. Saved as your own version.",
      },
    ],
    comparison: {
      toggleLabel: "Show the tweaked version",
      beforeLabel: "The original",
      beforeText: "Tuscan Chicken — serves 4 · 12 oz penne · 1 cup heavy cream · ½ tsp red-pepper flakes",
      afterLabel: "After your tweak",
      afterText:
        "Tuscan Chicken (low-carb, with heat) — serves 4 · zucchini noodles · ¾ cup cream · 1½ tsp red-pepper flakes and a pinch of cayenne",
    },
  },
    {
    title: "Import from anywhere",
    description:
      "Your recipes live everywhere — a blog post here, a photo of a handwritten card there, a wall of text in your notes. Send me any of them and I'll turn it into a proper recipe: titled, portioned, and broken into ingredients and steps you can cook from, search, and plan with.",
    detail:
      "No retyping, no reformatting, no scrolling past ads and life stories to reach the ingredients. A link, a photo, or pasted text is enough — I pull out the recipe, leave the rest behind, and show you the result to confirm before it joins your collection.",
    imageUrl: storyImageLandingImport,
    imageAlt: "An open cookbook beside a cooking pan",
    href: "/import",
    ctaLabel: "Import a recipe",
    examplesTitle: "Three ways to bring a recipe in",
    examples: [
      {
        label: "From a link",
        prompt: "Import the lasagna recipe from this blog post",
        result: "Imported “Best Lasagna” — 14 ingredients, 9 steps, serves 8. Take a look and save it when you're ready.",
      },
      {
        label: "From a photo",
        prompt: "Import the photo of Mom's recipe card",
        result: "I read the handwriting and built the recipe: “Mom's Apple Pie” — crust, filling, and bake times, ready for your edits.",
      },
      {
        label: "From pasted text",
        prompt: "Paste the recipe your sister texted you",
        result: "Turned your pasted text into a structured recipe with amounts, units, and steps in order.",
      },
    ],
  },
    {
    title: "Meal planning",
    description:
      "Decide dinner once, not every night at 6 p.m. Line up the week's meals from your own recipes, and I'll build the shopping list from the plan — every ingredient across every recipe, combined and organized, so one trip covers the week.",
    detail:
      "Plans flex the way real weeks do: move a busy-night meal to the weekend, swap in leftovers, scale a recipe up for guests. Your list updates with the plan, and tonight's dinner is always one glance away on your home page.",
    imageUrl: storyImageLandingMealPlanning,
    imageAlt: "A table of dishes shared family-style",
    href: "/meal-plans",
    ctaLabel: "Plan your meals",
    examplesTitle: "A week that plans itself",
    examples: [
      {
        label: "Build the week",
        prompt: "Plan dinners for Monday to Friday from my saved recipes",
        result:
          "Your week is set: Tuscan Chicken Monday, tacos Tuesday, soup Wednesday, pasta Thursday, and pizza night Friday — with a combined shopping list ready to go.",
      },
      {
        label: "One trip, whole list",
        prompt: "Make my shopping list for this plan",
        result:
          "I combined 5 recipes into one list of 32 items, merged the duplicates (olive oil three times, garlic twice), and grouped everything by store section.",
      },
    ],
  },
    {
    title: "Cook mode",
    description:
      "When your hands are covered in flour, the last thing you need is a tiny scrolling recipe. Cook mode puts one step at a time on screen in big, readable type, keeps the screen awake, and runs your timers alongside — so the recipe keeps up with you, not the other way around.",
    detail:
      "Timers are named for the step that started them, so “pasta water” and “sauce simmer” never get mixed up, and a step that needs a time or a temperature shows it right in the step — no jumping back to the ingredient list mid-sizzle.",
    imageUrl: storyImageLandingCookMode,
    imageAlt: "Cooking at the stove in a home kitchen",
    href: "/cook-mode",
    ctaLabel: "See cook mode",
    examplesTitle: "Made for messy hands",
    examples: [
      {
        label: "Step by step",
        prompt: "Brown the chicken, 6–8 minutes per side.",
        result: "One step, full screen, with its timer one tap away — move on when you're ready for the next.",
      },
      {
        label: "Timers that keep up",
        prompt: "Start a timer for the pasta",
        result: "“Pasta — 10:00” is running and labeled, right beside the step that needs it. Start as many as the recipe calls for.",
      },
    ],
  },
    {
    title: "Connect your assistant",
    description:
      "Your recipes shouldn't be locked inside one app. Connect Eciperay to the assistant you already talk to, and your whole collection becomes something you can ask for out loud: imports, searches, and meal plans that draw on your real recipes and your real calendar.",
    detail:
      "It speaks the Model Context Protocol (MCP), the open standard assistants use to work with your tools — so the assistant you already use can read and organize your Eciperay recipes with your permission, and every change lands back here, in one place.",
    imageUrl: storyImageLandingMcp,
    imageAlt: "A finished rice dish, ready to serve",
    href: "/mcp",
    ctaLabel: "Explore the MCP server",
    examplesTitle: "Ask your assistant",
    examples: [
      {
        label: "Bring everything together",
        prompt:
          "Hey assistant, pull all my recipes from Google Drive and import them into Eciperay so I can track them all from a single location",
        result: "Imported 43 recipes from your Drive into Eciperay — duplicates flagged, everything searchable in one place.",
      },
      {
        label: "Plan around my week",
        prompt:
          "Hey assistant, help me create a meal plan using recipes from Eciperay that fit into my schedule from Google Calendar",
        result:
          "Built a plan around your week: quick recipes on your late nights, the big batch stew on Saturday, and nothing planned for Friday's dinner out.",
      },
    ],
    },
  ],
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
