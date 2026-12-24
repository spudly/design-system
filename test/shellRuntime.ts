/**
 * Shared shell-page test scaffolding (#979 tranche 3): the
 * lazy loader core — React, the SSR renderer, Tamagui's
 * provider, the BigFooter shell module, and the built
 * per-component view modules and the per-component widget modules — plus
 * the banner test-data factory.
 * LandingPage's suite is the remaining consumer; the
 * AppShellPage / TabbedShellPage suites were deleted with
 * their pages (#1162 / #1193).
 */
import { loadSsrCore } from "./ssrRuntime.js";
import { loadViewsDist } from "./viewsDist.js";
import { loadWidgetsDist } from "./widgetsDist.js";

type ShellRuntimeBase = Awaited<ReturnType<typeof loadShellRuntimeBaseImpl>>;

async function loadShellRuntimeBaseImpl() {
  const { React, renderToString, TamaguiProvider, dist } = await loadSsrCore();
  const shellModule = (await import("../dist/widgets/content/BigFooter.js")) as Record<
    string,
    unknown
  >;
  const distViews = await loadViewsDist();
  const distWidgets = await loadWidgetsDist();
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

/**
 * Banner test data with call counters (#979 tranche 4): the
 * consent/install banner literals the shell suites pass as host
 * data, with accepts/declines/dismissals counted on the
 * returned `counts` object.
 */
export function makeBannerTestData() {
  const counts = { accepts: 0, declines: 0, dismissals: 0 };
  const consentBanner = {
    messageBeforeLink: "We use cookies as described in our",
    linkLabel: "privacy policy",
    linkHref: "/privacy",
    messageAfterLink: ".",
    onAccept: () => {
      counts.accepts += 1;
    },
    onDecline: () => {
      counts.declines += 1;
    },
  };
  const installBanner = {
    message: "Get the app for the best experience.",
    links: [{ label: "App Store", href: "https://apps.example.test/install" }],
    onDismiss: () => {
      counts.dismissals += 1;
    },
  };
  return { consentBanner, installBanner, counts };
}
