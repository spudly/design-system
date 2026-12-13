/**
 * Shared built-page runtime loader for the element-tree
 * page tests (#1032 tranche 9 dedup): the whole-page
 * runtime from loadPageRuntime, merged with the named
 * exports of the caller's built dist modules. Each page
 * test used to carry its own copy of the loadPageRuntime
 * thunk that differed only in the dist modules and export
 * names; the modules are data now — keys are paths
 * relative to dist/ (for example
 * "pages/eciperay/ImportUrlPage.js"), values the export
 * names to pick from each.
 */
import { loadPageRuntime } from "./pageRuntime.js";

/** Load the page runtime plus the named dist-module exports. */
export function loadDistPageRuntime(
  modules: Record<string, readonly string[]>,
): Promise<Record<string, unknown>> {
  return loadPageRuntime(async () => {
    const merged: Record<string, unknown> = {};
    for (const [path, names] of Object.entries(modules)) {
      const distModule = (await import(`../dist/${path}`)) as Record<string, unknown>;
      for (const name of names) merged[name] = distModule[name];
    }
    return merged;
  });
}
