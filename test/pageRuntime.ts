/**
 * Shared whole-page behavior-test runtime (#981 dedup).
 *
 * The converted page/view behavior tests (ProfilePage,
 * RecipeDetailPage, RecipesPage, RecipeOverviewPanel,
 * servingsScaleControls) each carried a copy of this loader: React,
 * the SSR server renderer, Tamagui's provider, and the internal
 * dist surface, with `renderToHtml` bound to the whole-page flow
 * (the providers and fixture voice the pages render inside). The
 * copies were the largest remaining jscpd clone family in the
 * suite, so the loader lives here once; each test file supplies
 * only its own extra built-module exports (its page/view modules)
 * through the extras thunk.
 *
 * Memoized per process — and each test file runs in its own
 * process under the test runner, so one file's extras never leak
 * into another file's runtime.
 */
import { loadInternalDist } from "./internalDist.js";

let runtimePromise: Promise<Record<string, unknown>> | undefined;

/** Load the shared page-test runtime, merged with the caller's
 * extra built-module exports. */
export function loadPageRuntime(
  extras: () => Promise<Record<string, unknown>> = () => Promise.resolve({}),
): Promise<Record<string, unknown>> {
  runtimePromise ??= (async () => {
    const { makeRenderToHtml } = await import("./wholePageFlow.js");
    const reactModule = (await import("react")) as { default: unknown };
    const React = reactModule.default as { createElement: (...args: unknown[]) => unknown };
    const serverModule = (await import("react-dom/server")) as Record<string, unknown>;
    const { TamaguiProvider } = (await import("tamagui")) as Record<string, unknown>;
    const dist: Record<string, unknown> = await loadInternalDist();
    const runtime: Record<string, unknown> = {
      React,
      renderToString: serverModule.renderToString,
      TamaguiProvider,
      ...dist,
      ...(await extras()),
    };
    runtime.renderToHtml = makeRenderToHtml(() => Promise.resolve(runtime));
    return runtime;
  })();
  return runtimePromise;
}
