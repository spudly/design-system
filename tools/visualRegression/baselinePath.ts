// The driver's per-story baseline path (issue #530): in tree
// layout the canonical join; in repo layout the resolved
// colocated path — or null when the story is not in the index.
// Split out of baselinesLayout.ts for the shared max-lines cap;
// baselinesLayout.ts re-exports these names.

import { join } from "node:path";

import { baselineRelPath, buildStoryIndex, type StoryIndex } from "./baselineResolver.js";

// The index is built once per baselines root.
/** The config subset resolveBaselinePath reads. */
export type BaselinePathConfig = {
  baselinesDir: string;
  baselinesLayout?: string;
  variant?: string;
};

const indexByRoot = new Map<string, StoryIndex>();
export function resolveBaselinePath(
  config: BaselinePathConfig,
  storyId: string,
  theme: string,
): string | null {
  const narrow = config.variant === "narrow";
  if (config.baselinesLayout !== "repo") {
    return join(config.baselinesDir, theme, `${storyId}${narrow ? "-narrow" : ""}.png`);
  }
  if (!indexByRoot.has(config.baselinesDir)) {
    indexByRoot.set(config.baselinesDir, buildStoryIndex(config.baselinesDir));
  }
  const rel = baselineRelPath(indexByRoot.get(config.baselinesDir), storyId, theme, narrow);
  return rel ? join(config.baselinesDir, rel) : null;
}

