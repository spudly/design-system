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
