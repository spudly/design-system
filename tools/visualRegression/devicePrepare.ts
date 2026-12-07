// Capture-set preparation for device mode: apply the story
// filter and the scoped-run restriction (issue #114), warn on
// scoped ids the app index does not hold, and log the pair
// count. Split out of deviceMode.ts for the shared max-lines cap.

import type { VrConfig } from "./deviceMode.js";

type StoryEntry = { id: string };

export function prepareCaptureSet(
  config: VrConfig,
  stories: StoryEntry[],
  inActiveScope: (storyId: string, theme: string) => boolean,
): StoryEntry[] {
  if (config.storyFilter) stories = stories.filter((s) => s.id.includes(config.storyFilter));
  if (config.storyIds) {
    // Scoped run (issue #114): capture only the affected stories.
    // A scoped id missing from the app index means the mapping and
    // the app disagree — warn loudly rather than silently skip it.
    const missing = [...config.storyIds].filter((id) => !stories.some((s) => s.id === id));
    if (missing.length > 0) console.warn("WARN: scoped ids not in app index:", missing.join(", "));
    stories = stories.filter((s) => config.storyIds.has(s.id));
  }
  const inScopeCount = config.themes.reduce(
    (n, theme) => n + stories.filter((s) => inActiveScope(s.id, theme)).length,
    0,
  );
  console.log(
    `capturing ${inScopeCount} (story x theme) pairs in capture scope ${
      config.variant === "narrow"
        ? `(narrow-viewport variant: RecipesPage stories only, own brand; index holds ${stories.length} stories x ${config.themes.length} themes)`
        : `(page stories only, own brand; index holds ${stories.length} stories x ${config.themes.length} themes)`
    }`,
  );
  return stories;
}
