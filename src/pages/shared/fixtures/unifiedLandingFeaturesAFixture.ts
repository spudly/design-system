import {
  storyImageLandingImport,
  storyImageLandingMealPlanning,
  storyImageLandingTweak,
} from "../../../storyFixtures.js";

/** Unified landing fixture (#1002): feature showcases, part 1. */
export const unifiedLandingFeaturesA = [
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
];
