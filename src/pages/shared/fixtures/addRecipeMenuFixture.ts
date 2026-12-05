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
