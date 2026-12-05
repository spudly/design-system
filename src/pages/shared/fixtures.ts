/* eslint-disable max-lines -- shared fixture data set; a single declarative data table consumed as one unit (#902 T4) */
import { tagColorNames, type TagColorName } from "../../themes/tagColors.js";
import {
  storyImageLandingCookMode,
  storyImageLandingImport,
  storyImageLandingMealPlanning,
  storyImageLandingMcp,
  storyImageLandingRailChicken,
  storyImageLandingRailPizza,
  storyImageLandingTweak,
} from "../../storyFixtures.js";
import type { BigFooterData } from "../../widgets/content/BigFooter.js";
import type { LegalDocumentPageProps } from "../eciperay/LegalDocumentPage.js";
import type { TagsPageTag } from "../eciperay/TagsPage.js";

import type { AdminSectionNavData } from "./AdminSectionNav.js";

/**
 * Static fixture data for the full-page demo stories (design-system#44).
 *
 * Rules — these keep page screenshots deterministic, which is what makes
 * the Chromatic diffs on these stories meaningful:
 * - No network calls, no real API/auth/backend data. Everything a page
 *   story renders comes from this file.
 * - No clocks or relative timestamps: dates are fixed literal strings
 *   ("Week of Monday, October 19, 2026"), never the current time,
 *   "2h ago", or anything that changes between runs.
 * - No external images: people are represented by Avatar's initials
 *   fallback, never an image URL.
 * - Data mirrors the real screens' content shape (titles, meta lines,
 *   ingredient/step lists, week plans) so a page story composes the way
 *   the real screen does — when a real screen's layout changes
 *   deliberately, update its page story in the same spirit.
 */

export const recipeDetailFixture = {
  title: "Creamy Tuscan Garlic Chicken",
  meta: "30 min · 4 servings · Dinner",
  tags: ["Dinner", "Chicken", "One pan"],
  ingredients: [
    { label: "Chicken breasts", metadata: "1 1/2 lb, sliced" },
    { label: "Garlic cloves", metadata: "4, minced" },
    { label: "Sun-dried tomatoes", metadata: "1/2 cup, drained" },
    { label: "Heavy cream", metadata: "1 cup" },
    { label: "Baby spinach", metadata: "2 cups" },
    { label: "Parmesan cheese", metadata: "1/2 cup, grated" },
  ],
  steps: [
    "Season the chicken and sear in a large skillet until golden, about 5 minutes per side. Set aside.",
    "In the same skillet, cook the garlic and sun-dried tomatoes until fragrant, about 1 minute.",
    "Pour in the cream, simmer gently, and stir in the Parmesan until the sauce thickens.",
    "Wilt the spinach into the sauce, return the chicken, and simmer 5 minutes until cooked through.",
  ],
};

export type MealPlanDayFixture = {
  day: string;
  dateLabel: string;
  dish: string;
  meta: string;
};

/** Fixed week — the date labels are literals on purpose (see header). */
export const mealPlanFixture: { weekLabel: string; days: MealPlanDayFixture[] } = {
  weekLabel: "Week of Monday, October 19, 2026",
  days: [
    { day: "Monday", dateLabel: "Oct 19", dish: "Creamy Tuscan Garlic Chicken", meta: "30 min" },
    { day: "Tuesday", dateLabel: "Oct 20", dish: "Classic Stuffed Peppers", meta: "45 min" },
    { day: "Wednesday", dateLabel: "Oct 21", dish: "Arroz con Pollo", meta: "50 min" },
    { day: "Thursday", dateLabel: "Oct 22", dish: "Vegetable Stir-Fry", meta: "25 min" },
    { day: "Friday", dateLabel: "Oct 23", dish: "Homemade Pizza", meta: "40 min" },
    { day: "Saturday", dateLabel: "Oct 24", dish: "Fudgy Brownies", meta: "Dessert · 35 min" },
    { day: "Sunday", dateLabel: "Oct 25", dish: "Leftovers", meta: "No cooking" },
  ],
};

export const passageFixture = {
  reference: "Psalm 23:1-3",
  text: "The LORD is my shepherd; I shall not want. He makes me lie down in green pastures. He leads me beside still waters. He restores my soul.",
  drillWords: ["want", "pastures", "waters"],
};

export const verseListFixtures = [
  { reference: "Psalm 23:1", hint: "The LORD is my shepherd; I shall not want." },
  { reference: "Proverbs 3:5", hint: "Trust in the LORD with all your heart…" },
  { reference: "Philippians 4:6-7", hint: "Do not be anxious about anything…" },
  { reference: "Isaiah 40:31", hint: "But they who wait for the LORD shall renew their strength…" },
];

export const progressFixtures = {
  stats: [
    { value: "12", label: "verses mastered", sublabel: "of 20 in this set" },
    { value: "3", label: "in progress", sublabel: "started this month" },
    { value: "85%", label: "drill accuracy", sublabel: "last 7 days" },
  ],
  passages: [
    { reference: "Psalm 23:1-3", percent: 80 },
    { reference: "Proverbs 3:5-6", percent: 45 },
    { reference: "Isaiah 40:31", percent: 20 },
  ],
};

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

/**
 * Meal / meal-plan form fixtures (#125): the option sets are app
 * data in production (the recipe and meal queries are the app's);
 * here they are written out literally in the pages' view-model
 * shapes, mirroring the app forms' content.
 */
export const mealFormFixture = {
  title: "Sunday Chicken Dinner",
  notes: "The kids asked for the Tuscan chicken again.",
  // The story's simulated library (#383): the story filters
  // it by the search text to stand in for the host's
  // server-side search, and resolves selections from it.
  recipeOptions: [
    { id: "tuscan-chicken", label: "Creamy Tuscan Garlic Chicken", servings: 4 },
    { id: "stuffed-peppers", label: "Classic Stuffed Peppers", servings: 6 },
    { id: "arroz-con-pollo", label: "Arroz con Pollo", servings: 8 },
    { id: "fudgy-brownies", label: "Fudgy Brownies", servings: 12 },
  ],
  searchText: "peppers",
  selectedRecipes: [
    { id: "tuscan-chicken", label: "Creamy Tuscan Garlic Chicken", servings: 4 },
    { id: "fudgy-brownies", label: "Fudgy Brownies", servings: 12 },
  ],
  servingsByRecipeId: { "tuscan-chicken": 6, "fudgy-brownies": 12 },
  // Servings to eat (#659): the Tuscan chicken's eat equals its
  // cook (6 = 6, the equal case) and the brownies' eat diverges
  // from their cook (4 to eat of 12 to cook, the divergent case).
  servingsToEatByRecipeId: { "tuscan-chicken": 6, "fudgy-brownies": 4 },
  // Direct ingredients (#440): entered on the meal itself, in
  // the form's free-text field shape. Servings to eat (#659):
  // the olive oil's eat is set ("6") and the Parmesan's eat is
  // blank ("") — the blank case the host interprets.
  ingredients: [
    {
      id: "ing-olive-oil",
      name: "Olive oil",
      quantity: "2",
      unit: "tbsp",
      servings: "6",
      servingsToEat: "6",
    },
    {
      id: "ing-parmesan",
      name: "Parmesan",
      quantity: "1/2",
      unit: "cup",
      servings: "6",
      servingsToEat: "",
    },
  ],
};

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

/**
 * Shopping list fixture (#125): line view-models in the page's
 * shape — the quantity labels are pre-composed strings, as the
 * app host composes them from its quantity/unit data.
 */
export const shoppingListFixture = {
  lines: [
    { key: "chicken-breast", name: "Chicken breast", quantityLabel: "2 lb", isChecked: true },
    { key: "heavy-cream", name: "Heavy cream", quantityLabel: "1 pint", isChecked: false },
    { key: "spinach", name: "Baby spinach", quantityLabel: "5 oz", isChecked: false },
    {
      key: "parmesan",
      name: "Parmesan, grated",
      quantityLabel: "1 cup",
      isOptional: true,
      isChecked: false,
    },
    { key: "brownies-mix", name: "Cocoa powder", quantityLabel: null, isChecked: false },
  ],
};

/**
 * Meal detail fixture (#125): member subtitles are pre-composed
 * strings, as the app host composes them (servings line plus the
 * nutrition summary).
 */
export const mealDetailFixture = {
  title: "Sunday Chicken Dinner",
  notes: "The kids asked for the Tuscan chicken again.",
  nutritionLabel: "1,240 cal · 82g protein",
  members: [
    {
      recipeId: "tuscan-chicken",
      href: "/recipes/tuscan-chicken",
      title: "Creamy Tuscan Garlic Chicken",
      subtitle: "6 servings · 640 cal · 42g protein · satiety 74",
    },
    {
      recipeId: "fudgy-brownies",
      href: "/recipes/fudgy-brownies",
      title: "Fudgy Brownies",
      subtitle: "12 servings · 310 cal · 4g protein · satiety 38",
    },
    {
      recipeId: "arroz-con-pollo",
      href: "/recipes/arroz-con-pollo",
      title: "Arroz con Pollo",
      subtitle: "8 servings",
      isUnavailable: true,
    },
  ],
  // Direct ingredients (#440): no destination page, so their
  // rows are plain rows carrying a pre-composed subtitle.
  ingredients: [
    { id: "ing-olive-oil", name: "Olive oil", subtitle: "2 tbsp · 240 cal" },
    { id: "ing-parmesan", name: "Parmesan", subtitle: "1/2 cup · 210 cal · 19g protein" },
  ],
};

/** Cooking mode fixture (#125): the plan's steps as view-models. */
export const mealCookingFixture = {
  mealTitle: "Sunday Chicken Dinner",
  steps: [
    {
      stepNumber: 1,
      recipeTitle: "Creamy Tuscan Garlic Chicken",
      body: "Season the chicken with salt, pepper, and Italian seasoning.",
    },
    {
      stepNumber: 2,
      recipeTitle: "Creamy Tuscan Garlic Chicken",
      body: "Sear in a hot pan until golden, about 5 minutes per side. Set aside.",
    },
    {
      stepNumber: 3,
      recipeTitle: "Creamy Tuscan Garlic Chicken",
      body: "Add garlic, sun-dried tomatoes, cream, and spinach. Simmer until the spinach wilts, then return the chicken to the pan.",
    },
    {
      stepNumber: 1,
      recipeTitle: "Fudgy Brownies",
      body: "Whisk the cocoa, sugar, and melted butter until glossy.",
    },
  ],
};

/**
 * Meals hub fixture (#125): meal rows carry pre-composed
 * subtitles (member count plus nutrition summary), and the plans
 * are MealPlansPage items, as the app host composes both.
 */
export const mealsHubFixture = {
  meals: [
    {
      id: "sunday-dinner",
      href: "/meals/sunday-dinner",
      title: "Sunday Chicken Dinner",
      subtitle: "2 recipes · 1,240 cal",
    },
    {
      id: "taco-night",
      href: "/meals/taco-night",
      title: "Taco Night",
      subtitle: "3 recipes · 980 cal",
    },
    {
      id: "pizza-friday",
      href: "/meals/pizza-friday",
      title: "Pizza Friday",
      subtitle: "1 recipe",
    },
  ],
  plans: [
    {
      id: "week-of-oct-19",
      href: "/meal-plans/week-of-oct-19",
      title: "Week of October 19",
      subtitle: "7 entries · 2026-10-19 – 2026-10-25",
    },
    {
      id: "week-of-oct-26",
      href: "/meal-plans/week-of-oct-26",
      title: "Week of October 26",
      subtitle: "5 entries",
    },
  ],
};

/**
 * Access tokens fixture (#126): rows are view-models — the host
 * pre-formats each row's meta line ("Created … · Last used …"),
 * as the app host does. Prefixes are the tokens' non-secret
 * prefixes.
 */
export const accessTokensFixture = {
  tokens: [
    {
      id: "token-1",
      name: "Claude Desktop",
      prefix: "ecp_9f2ka",
      metaLabel: "Created Oct 2, 2026 · Last used Oct 24, 2026",
    },
    {
      id: "token-2",
      name: "Backup script",
      prefix: "ecp_41mdx",
      metaLabel: "Created Sep 14, 2026 · Never used",
    },
    {
      id: "token-3",
      name: "Old laptop",
      prefix: "ecp_77qpa",
      metaLabel: "Created Jun 30, 2026 · Last used Aug 11, 2026",
      revoked: true,
    },
  ],
  createdSecret: "ecp_example_000000000000000000000000",
};

/**
 * Nutrition goals fixture (#126): the goals view-model —
 * numbers or null, as the host's form state carries them.
 */
export const nutritionGoalsFixture = {
  caloriesMin: 1900,
  caloriesMax: 2100,
  proteinGMin: 130,
  proteinGMax: 150,
  carbsGMin: 200,
  carbsGMax: 240,
  fatGMin: 60,
  fatGMax: 80,
  satietyScoreMin: null,
  satietyScoreMax: null,
};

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

/**
 * Landing fixture (#171): mirrors @eciperay/client's landingCopy
 * constants (the host's copy source of truth) and the CTA shape
 * the web host passes — Discover and Sign up routes plus the
 * mobile-app install link. The install href is a same-shaped
 * stand-in: fixtures.ts bans URL literals so screenshots stay
 * deterministic (#44); the host passes the real install URL.
 */
export const landingFixture = {
  heroTitle: "Your recipes, organized and ready to cook",
  heroSubtitle:
    "Save recipes from anywhere, tweak them, and share what you love with friends or the community.",
  discoverCta: { label: "Discover public recipes", href: "/discover" },
  signUpCta: { label: "Sign up free", href: "/signup" },
  getAppCta: { label: "Get the mobile app", href: "/get-the-app" },
  featureOne: {
    title: "Import from anywhere",
    description: "Paste a URL, photo, or notes and I'll turn it into a structured recipe.",
  },
  featureTwo: {
    title: "Cook with confidence",
    description: "Scale servings, track versions, and follow step-by-step cooking mode.",
  },
  featureThree: {
    title: "Share on your terms",
    description: "Keep recipes private, share unlisted links, or publish to the community.",
  },
};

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

/**
 * Tags fixture (#126): tag view-models plus the selectable swatch
 * palette, which crosses as a prop in token names (#207 — the
 * canonical `tagColorNames` list).
 */
export const tagsFixture: { tags: TagsPageTag[]; colorOptions: TagColorName[] } = {
  tags: [
    { id: "tag-1", name: "Weeknight", color: "green" },
    { id: "tag-2", name: "Comfort food", color: "orange" },
    { id: "tag-3", name: "Freezer-friendly", color: "blue" },
  ],
  colorOptions: [...tagColorNames],
};

/**
 * Add-recipe menu fixture (#126): the options are app data —
 * labels, descriptions, and navigation targets.
 */
export const addRecipeMenuFixture = {
  options: [
    {
      label: "Create manually",
      description: "Type in a recipe from scratch.",
      href: "/recipes/new/manual",
    },
    {
      label: "Generate",
      description: "Describe what you want and I'll draft it.",
      href: "/recipes/new/ai",
    },
    {
      label: "Import from text",
      description: "Paste a recipe from anywhere.",
      href: "/recipes/new/import-text",
    },
    {
      label: "Import from URL",
      description: "Pull a recipe from a web page.",
      href: "/recipes/new/import-url",
    },
    {
      label: "Import from image",
      description: "Snap a photo of a recipe card or page.",
      href: "/recipes/new/import-image",
    },
  ],
};

/**
 * AI session fixtures (#126): the two flows' config strings
 * (app content) and a planning-stage session view-model — the
 * host resolves the phase label and the stage booleans.
 */
export const aiSessionGenerateConfigFixture = {
  title: "Generate",
  intro:
    "Tell me what you'd like to cook. I'll sketch a plan first — you approve it before I write the full recipe.",
  promptPlaceholder: "e.g. A cozy vegetarian dinner for four…",
  startLabel: "Start planning",
  startPendingLabel: "Starting…",
  previewTitle: "Proposed recipe",
  finalizeLabel: "Save recipe",
  finalizePendingLabel: "Saving…",
};

export const aiSessionPlanningFixture = {
  phaseLabel: "Planning",
  messages: [
    {
      role: "user" as const,
      content: "A cozy vegetarian dinner for four, something with mushrooms.",
    },
    {
      role: "assistant" as const,
      content:
        "How about a creamy mushroom stroganoff over egg noodles? Serves four, about 35 minutes, with a simple green salad on the side.",
    },
  ],
  canRefine: true,
  canCancel: true,
};

export const aiSessionPreviewFixture = {
  phaseLabel: "Preview ready",
  messages: [
    {
      role: "user" as const,
      content: "A cozy vegetarian dinner for four, something with mushrooms.",
    },
    {
      role: "assistant" as const,
      content: "Creamy mushroom stroganoff it is — here's the full recipe for your review.",
    },
  ],
  canRefine: false,
  canCancel: true,
};

/**
 * Legal document fixtures for LegalDocumentPage (#170): two short
 * documents in the real pages' shape — the privacy policy and the
 * terms are the same page driven by different content props. The
 * copy is fixture prose written for the stories (the real legal
 * text is app content and stays app-side); the structure mirrors
 * the real documents: paragraphs mixing plain, strong, and code
 * spans, bullet lists whose items lead with a strong phrase, and a
 * mailto link span mid-sentence in the contact section. Dates are
 * fixed literals per the fixture rules above.
 */
const legalFooterFixture: LegalDocumentPageProps["footer"] = {
  brand: { label: "Eciperay", href: "/", mark: "eciperay" },
  columns: [
    {
      title: "Legal",
      links: [
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms of Service", href: "/terms" },
        {
          label: "Do Not Sell or Share My Personal Information",
          href: "/do-not-sell-or-share",
        },
      ],
    },
  ],
  storeLinks: [
    { label: "Download on the App Store", href: "/app-store", store: "app-store" },
    { label: "Get it on Google Play", href: "/google-play", store: "google-play" },
  ],
  socialLinks: [],
};

export const legalPrivacyFixture: LegalDocumentPageProps = {
  title: "Privacy Policy",
  lastUpdated: "July 22, 2026",
  brandLabel: "Eciperay",
  brandHref: "/",
  signInLabel: "Sign in",
  signInHref: "/login",
  footer: legalFooterFixture,
  sections: [
    {
      title: "Information we collect",
      blocks: [
        {
          type: "paragraph",
          spans: [
            { type: "text", text: "Eciperay collects the information you give us when you " },
            { type: "strong", text: "create an account" },
            { type: "text", text: " and save recipes, including:" },
          ],
        },
        {
          type: "list",
          items: [
            [
              { type: "strong", text: "Account details." },
              { type: "text", text: " Your name and email address." },
            ],
            [
              { type: "strong", text: "Your content." },
              { type: "text", text: " Recipes, meal plans, and notes you save." },
            ],
            [
              { type: "strong", text: "Usage data." },
              { type: "text", text: " Which features you use, so we can improve them." },
            ],
          ],
        },
      ],
    },
    {
      title: "Search engines",
      blocks: [
        {
          type: "paragraph",
          spans: [
            { type: "text", text: "Private pages carry a " },
            { type: "code", text: "noindex" },
            { type: "text", text: " directive so search engines do not list them." },
          ],
        },
      ],
    },
    {
      title: "Contact us",
      blocks: [
        {
          type: "paragraph",
          spans: [
            { type: "text", text: "Questions about this policy? Email us at " },
            { type: "link", label: "legal@example.com", href: "mailto:legal@example.com" },
            { type: "text", text: " and we will reply within a few days." },
          ],
        },
      ],
    },
  ],
};

export const legalTermsFixture: LegalDocumentPageProps = {
  title: "Terms of Service",
  lastUpdated: "June 18, 2026",
  brandLabel: "Eciperay",
  brandHref: "/",
  signInLabel: "Sign in",
  signInHref: "/login",
  footer: legalFooterFixture,
  sections: [
    {
      title: "Using Eciperay",
      blocks: [
        {
          type: "paragraph",
          spans: [
            {
              type: "text",
              text: "By using Eciperay you agree to these terms. You may use the service to store and share your own recipes, and you are responsible for your account activity.",
            },
          ],
        },
        {
          type: "list",
          items: [
            [
              { type: "strong", text: "Your recipes stay yours." },
              { type: "text", text: " You keep ownership of the content you save." },
            ],
            [
              { type: "strong", text: "Be considerate." },
              { type: "text", text: " Do not upload content that infringes others' rights." },
            ],
          ],
        },
      ],
    },
    {
      title: "Contact us",
      blocks: [
        {
          type: "paragraph",
          spans: [
            { type: "text", text: "Questions about these terms? Email us at " },
            { type: "link", label: "legal@example.com", href: "mailto:legal@example.com" },
            { type: "text", text: "." },
          ],
        },
      ],
    },
  ],
};

/**
 * BigFooter fixtures (#410): the footer data objects the page
 * stories pass through each page's `footer` prop, in the shape a
 * real app host supplies. The Eciperay fixture carries the Legal
 * column convention — Privacy, Terms, and "Do Not Sell or Share
 * My Personal Information" (eciperay #408) — as caller data.
 * Storybook socials use the Feather social glyphs the component
 * supports; production hosts ship an empty socialLinks array
 * until they have socials. Hrefs are root-relative story
 * destinations (the fixtures ban external URLs outright).
 */
/**
 * Admin section nav fixtures (#1018): the nav data objects the
 * admin page stories pass through each page's `adminNav` prop,
 * in the shape a real app host supplies — the two admin
 * sections as root-relative story destinations, with each
 * page's own section as `current`.
 */
const adminSectionNavItems = [
  { value: "tags", label: "Tags", href: "/admin/tags" },
  { value: "data-quality", label: "Data Quality", href: "/admin/data-quality" },
] as const;

export const adminTagsNavFixture: AdminSectionNavData = {
  items: [...adminSectionNavItems],
  current: "tags",
};

export const adminDataQualityNavFixture: AdminSectionNavData = {
  items: [...adminSectionNavItems],
  current: "data-quality",
};

export const eciperayFooterFixture: BigFooterData = {
  brand: { label: "Eciperay", href: "/", mark: "eciperay" },
  columns: [
    {
      title: "Product",
      links: [
        { label: "Recipes", href: "/recipes" },
        { label: "Meal plans", href: "/meal-plans" },
        { label: "Discover", href: "/discover" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About", href: "/about" },
        { label: "Feedback", href: "/feedback" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms of Service", href: "/terms" },
        {
          label: "Do Not Sell or Share My Personal Information",
          href: "/do-not-sell-or-share",
        },
      ],
    },
  ],
  storeLinks: [
    { label: "Download on the App Store", href: "/app-store", store: "app-store" },
    { label: "Get it on Google Play", href: "/google-play", store: "google-play" },
  ],
  socialLinks: [
    { label: "Eciperay on Facebook", href: "/social/facebook", icon: "facebook" },
    { label: "Eciperay on Instagram", href: "/social/instagram", icon: "instagram" },
    { label: "Eciperay on Twitter", href: "/social/twitter", icon: "twitter" },
  ],
};

export const memorizeFooterFixture: BigFooterData = {
  brand: { label: "Memorize", href: "/" },
  columns: [
    {
      title: "Product",
      links: [
        { label: "My verses", href: "/my-verses" },
        { label: "Search verses", href: "/search" },
        { label: "Review", href: "/review" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms of Service", href: "/terms" },
      ],
    },
  ],
  storeLinks: [
    { label: "Download on the App Store", href: "/app-store", store: "app-store" },
    { label: "Get it on Google Play", href: "/google-play", store: "google-play" },
  ],
  socialLinks: [
    { label: "Memorize on YouTube", href: "/social/youtube", icon: "youtube" },
    { label: "Memorize on GitHub", href: "/social/github", icon: "github" },
  ],
};
