import {
  storyImageLandingCookMode,
  storyImageLandingMcp,
} from "../../../storyFixtures.js";

/** Unified landing fixture (#1002): feature showcases, part 2. */
export const unifiedLandingFeaturesB = [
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
];
