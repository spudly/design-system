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
import assert from "node:assert/strict";
import type { ReactNode } from "react";

import { loadSsrCore, renderSsr } from "./ssrRuntime.js";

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

/** Node shape for the shell element trees (#979 tranche 4). */
type ShellTestNode =
  ShellTestElement | string | number | boolean | null | undefined | ShellTestNode[];

/** Props shape for the shell element trees (#979 tranche 4): the banner handlers both shells' banners carry. */
type ShellTestProps = {
  children?: ShellTestNode;
  onPress: () => void;
  onAccept: () => void;
  onDecline: () => void;
  onDismiss: () => void;
  [key: string]: unknown;
};

/** Element shape for the shell element trees (#979 tranche 4). */
export type ShellTestElement = {
  type: unknown;
  key: string | null;
  props: ShellTestProps;
};

/** Component shape for the shell pages under test (#979 tranche 4). */
export type ShellTestComponent = (props: Record<string, unknown>) => ShellTestElement;

/**
 * The shell suites' runtime core (#979 tranche 4): the shared
 * loader's picks plus the Tamagui/voice core; files intersect
 * it with their own page picks.
 */
export type ShellTestRuntime<T extends Record<string, unknown>> = {
  React: Record<string, unknown>;
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: (props: Record<string, unknown>) => ReactNode;
  createTamaguiConfig: (theme: unknown) => Record<string, unknown>;
  baseTheme: unknown;
  BigFooterShell: unknown;
  ScreenContainer: unknown;
  distViews: Record<string, unknown>;
  distWidgets: Record<string, unknown>;
} & T;

/** The screen's children in a shell tree (#979 tranche 4). */
export function shellScreenChildren(tree: ShellTestElement): ShellTestElement[] {
  const screen = tree.props.children as ShellTestElement;
  return screen.props.children as ShellTestElement[];
}

/** SSR-render a shell tree with the Tamagui style block stripped (#979 tranche 4). */
export async function renderShellToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { stripStyle: true });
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

/**
 * Assert a shell page tree is the BigFooterShell in content
 * scroll mode around the plain ScreenContainer, with the host
 * footer data crossing unchanged (#979 final tranche) — the
 * shell composition both shell suites open with.
 */
export function assertContentShellTree(
  tree: ShellTestElement,
  shell: { BigFooterShell: unknown; ScreenContainer: unknown },
  footer: unknown,
): void {
  assert.equal(tree.type, shell.BigFooterShell, "the page renders through the footer shell (#410)");
  assert.equal(tree.props.scrollMode, "content");
  assert.equal(tree.props.footer, footer, "the host footer data crosses unchanged");
  assert.equal(
    (tree.props.children as ShellTestElement).type,
    shell.ScreenContainer,
    "the content renders inside the plain ScreenContainer (#547)",
  );
}

/**
 * Assert a shell notice element renders through the banner
 * Row + StatusMessage with a DS Button action forwarding the
 * host callback (#979 final tranche); returns the action
 * element so the caller can fire it.
 */
export function assertBannerNotice(
  noticeEl: ShellTestElement,
  widgets: Record<string, unknown>,
  views: Record<string, unknown>,
  message: string,
  onPress: () => void,
): ShellTestElement {
  assert.equal(noticeEl.type, widgets.Row, "the notice renders through the banner Row (#746)");
  const [messageEl, actionEl] = noticeEl.props.children as ShellTestElement[];
  assert.equal(
    messageEl?.type,
    views.StatusMessage,
    "the message renders through StatusMessage",
  );
  assert.equal(messageEl?.props.message, message);
  assert.equal(actionEl?.type, widgets.Button, "the notice action renders as a DS Button");
  assert.equal(actionEl?.props.children, "Try again");
  assert.equal(actionEl?.props.onPress, onPress, "the host callback is forwarded to the Button");
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- the notice always carries its action element, asserted above
  return actionEl!;
}
