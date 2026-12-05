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
