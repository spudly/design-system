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
