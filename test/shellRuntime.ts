/**
 * Shared shell-page test scaffolding (#979 tranche 3).
 *
 * AppShellPage, TabbedShellPage, and LandingPage tests each
 * carried a copy of the lazy loader core — React, the SSR
 * renderer, Tamagui's provider, the BigFooter shell module,
 * and the built views/widgets barrels — plus the Suspense
 * fixtures (a content component that throws a promise, and
 * one that throws the dynamic-import error). The core and
 * fixtures live here once; each test file loads only its own
 * page module(s) on top.
 */
import { loadSsrCore } from "./ssrRuntime.js";

/** Suspense fixture: a content component that never resolves. */
export function PendingContent(): never {
  // eslint-disable-next-line @typescript-eslint/only-throw-error -- throwing a promise is the React Suspense protocol this fixture simulates
  throw new Promise(() => {
    /* noop */
  });
}

/** Suspense fixture: a content component whose load failed. */
export function FailingContent(): never {
  throw new Error("Failed to fetch dynamically imported module");
}

type ShellRuntimeBase = Awaited<ReturnType<typeof loadShellRuntimeBaseImpl>>;

async function loadShellRuntimeBaseImpl() {
  const { React, renderToString, TamaguiProvider, dist } = await loadSsrCore();
  const shellModule = (await import("../dist/widgets/content/BigFooter.js")) as Record<
    string,
    unknown
  >;
  const distViews = (await import("../dist/views/index.js")) as Record<string, unknown>;
  const distWidgets = (await import("../dist/widgets/index.js")) as Record<string, unknown>;
  return {
    React,
    renderToString,
    TamaguiProvider,
    dist,
    createTamaguiConfig: dist.createTamaguiConfig as (theme: unknown) => Record<string, unknown>,
    baseTheme: dist.baseTheme,
    BigFooterShell: shellModule.BigFooterShell,
    ScreenContainer: dist.ScreenContainer,
    distViews,
    distWidgets,
  };
}

let basePromise: Promise<ShellRuntimeBase> | undefined;

/** Load the shared shell-page runtime core (memoized). */
export function loadShellRuntimeBase(): Promise<ShellRuntimeBase> {
  basePromise ??= loadShellRuntimeBaseImpl();
  return basePromise;
}
