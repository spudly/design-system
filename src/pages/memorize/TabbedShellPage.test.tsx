/**
 * Contract + behavior tests for TabbedShellPage (#438 Part 5):
 * the tabbed app shell as a DS frame page, replacing the shell
 * Memorize's hosts hand-rolled (DS #437, memorize#100).
 *
 * The contracts pinned here:
 * 1. The frame is exported from the pages barrel; its props and
 *    tab data are type aliases (the repo-wide rule, #214). Tabs
 *    cross as DATA: button-form tabs carry id + label + slotted
 *    content; link-form tabs carry id + label + href and NO
 *    content (the navigation rule's two forms, mirroring Tabs
 *    and Button). Hosts never select icons (#880): the page maps
 *    a button-form tab's id to its own glyph internally — a
 *    known id renders its glyph, an unknown id renders none.
 * 2. The page composes DS components only — no direct Tamagui
 *    imports (#297's rule), no styling props, and NO
 *    ChunkErrorBoundary: lazy content renders through the
 *    internal LazySlot view, so hosts never import the boundary.
 *    No icon component is imported.
 * 3. Behavior (element tree + SSR): the active tab's content —
 *    and only it — renders through the slot; the slot is keyed
 *    by the active surface (the boundary's keyed-remount
 *    contract: switching surfaces clears a failure), with the
 *    host's `contentKey` winning; an override surface (the drill
 *    case) replaces tab content with no tab selected; a pending
 *    surface shows the DS loading state and a failed one the
 *    boundary's established fallback, shell intact around both.
 *
 * Converted from source scans to runtime checks in #733
 * tranche 6b: the page is called directly and its element tree
 * inspected, and the built pages barrel (dist/pages/index.d.ts
 * — a built-artifact read, not a source read) pins the export.
 * The former type-shape pins (tab/link-tab type blocks, alias
 * forms, import specifiers) and story pins were deleted: prop
 * shape is enforced by the TypeScript build, and story
 * coverage is pinned by the story-parity tests (Stephen,
 * 2026-11-20).
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import type { ReactNode } from "react";

import { loadInternalDist } from "../../../test/internalDist.js";

function PendingContent(): never {
  // eslint-disable-next-line @typescript-eslint/only-throw-error -- throwing a promise is the React Suspense protocol this fixture simulates
  throw new Promise(() => { /* noop */ });
}

function FailingContent(): never {
  throw new Error("Failed to fetch dynamically imported module");
}

const onTabSelect = () => { /* noop */ };

const here = dirname(fileURLToPath(import.meta.url));

void test("TabbedShellPage is exported from the built pages barrel", async () => {
  const { TabbedShellPage } = await loadRuntime();
  assert.equal(typeof TabbedShellPage, "function");
  const types = readFileSync(join(here, "../../..", "dist", "pages", "index.d.ts"), "utf8");
  assert.match(types, /TabbedShellPage/);
  assert.match(types, /type TabbedShellPageProps/);
  assert.match(types, /type TabbedShellPageTab/);
  assert.match(types, /type TabbedShellPageLinkTab/);
  assert.match(types, /type TabbedShellPageConsentBanner/);
  assert.match(types, /type TabbedShellPageInstallBanner/);
});

void test("the shell is BigFooterShell in content scroll mode around the plain ScreenContainer", async () => {
  const { React, TabbedShellPage, BigFooterShell, ScreenContainer } = await loadRuntime();
  const footer = { note: "host footer" };
  const tree = TabbedShellPage({
    title: "Memorize",
    tabs: sentinelTabs(React),
    activeTabId: "verses",
    onTabSelect: () => { /* noop */ },
    footer,
  });
  assert.equal(tree.type, BigFooterShell, "the page renders through the footer shell (#410)");
  assert.equal(tree.props.scrollMode, "content");
  assert.equal(tree.props.footer, footer, "the host footer data crosses unchanged");
  assert.equal(
    (tree.props.children as TestElement).type,
    ScreenContainer,
    "the content renders inside the plain ScreenContainer (#547)",
  );
});

// Runtime imports are lazy, like LandingPage.test.ts: the page
// is loaded from its own module (the pages barrel is not
// Node-importable).
type TestNode = TestElement | string | number | boolean | null | undefined | TestNode[];

type TestProps = {
  children?: TestNode;
  onPress: () => void;
  onAccept: () => void;
  onDismiss: () => void;
  [key: string]: unknown;
};

type TestElement = {
  type: unknown;
  key: string | null;
  props: TestProps;
};

type TestComponent = (props: Record<string, unknown>) => TestElement;

type TestRuntime = {
  React: Record<string, unknown>;
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: (props: Record<string, unknown>) => ReactNode;
  createTamaguiConfig: (theme: unknown) => Record<string, unknown>;
  baseTheme: unknown;
  BigFooterShell: unknown;
  ScreenContainer: unknown;
  TabbedShellPage: TestComponent;
  distViews: Record<string, unknown>;
  distWidgets: Record<string, unknown>;
};

let runtimePromise: Promise<TestRuntime> | undefined;
function loadRuntime(): Promise<TestRuntime> {
  runtimePromise ??= (async () => {
    const reactModule = await import("react");
    const React = reactModule.default as Record<string, unknown>;
    const serverModule = (await import("react-dom/server")) as Record<string, unknown>;
    const renderToString = serverModule.renderToString as (element: ReactNode) => string;
    // eslint-disable-next-line design-system/no-page-styling -- test harness imports TamaguiProvider directly to render the page under test; tests ship no page code
    const { TamaguiProvider } = (await import("tamagui")) as Record<string, unknown>;
    const dist: Record<string, unknown> = await loadInternalDist();
    const shellModule = (await import("../../../dist/widgets/content/BigFooter.js")) as Record<string, unknown>;
    const { TabbedShellPage } = (await import("../../../dist/pages/memorize/TabbedShellPage.js")) as Record<string, unknown>;
    const distViews = (await import("../../../dist/views/index.js")) as Record<string, unknown>;
    const distWidgets = (await import("../../../dist/widgets/index.js")) as Record<string, unknown>;
    return {
      React,
      renderToString,
      TamaguiProvider: TamaguiProvider as TestRuntime["TamaguiProvider"],
      createTamaguiConfig: dist.createTamaguiConfig as TestRuntime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      BigFooterShell: shellModule.BigFooterShell,
      ScreenContainer: dist.ScreenContainer,
      TabbedShellPage: TabbedShellPage as TestComponent,
      distViews,
      distWidgets,
    };
  })();
  return runtimePromise;
}
function screenChildren(tree: TestElement): TestElement[] {
  const screen = tree.props.children as TestElement;
  return screen.props.children as TestElement[];
}
async function renderToHtml(element: ReactNode) {
  const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme } = await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  const html = renderToString(
    <TamaguiProvider config={config} defaultTheme="light">
      {element}
    </TamaguiProvider>,
  );
  const styleEnd = html.lastIndexOf("</style>");
  return styleEnd === -1 ? html : html.slice(styleEnd + "</style>".length);
}
const sentinelTabs = (_React: unknown) => [
  {
    id: "verses",
    label: "My verses",
    content: <span>VERSES SURFACE</span>,
  },
  {
    id: "tags",
    label: "Tags",
    content: <span>TAGS SURFACE</span>,
  },
];
void test("the slot renders only the active tab's content, keyed by the active surface", async () => {
  const { React, TabbedShellPage, distViews } = await loadRuntime();
  const tree = TabbedShellPage({
    title: "Memorize",
    tabsLabel: "Memorize sections",
    tabs: sentinelTabs(React),
    activeTabId: "tags",
    onTabSelect,
  });
  assert.equal(tree.props.footer, undefined, "no footer data — no footer band (#410)");
  const [, title, tabBar, , slot] = screenChildren(tree);
  // #437: the header is the shared AppTopBar view, with the
  // shell's title as its brand (no href — the title navigates
  // nowhere).
  assert.deepEqual(title.props.brand, {
    label: "Memorize",
  });
  // The tab bar receives the tabs mapped to the Tabs contract:
  // id → value, and the page's own icon selection (#880) — the
  // known "tags" id carries its glyph as data, the unknown
  // "verses" id carries none.
  assert.deepEqual(tabBar.props.tabs, [
    {
      value: "verses",
      label: "My verses",
    },
    {
      value: "tags",
      label: "Tags",
      icon: "tags",
    },
  ]);
  assert.equal(tabBar.props.value, "tags");
  assert.equal(tabBar.props.onValueChange, onTabSelect);
  assert.equal(tabBar.props.label, "Memorize sections");
  // The content region is the internal LazySlot, keyed by the
  // active surface so switching tabs remounts it (a failure on
  // one surface clears when another is selected).
  assert.equal(slot.type, distViews.LazySlot);
  assert.equal(slot.key, "tags");
  assert.equal((slot.props.children as TestElement).props.children, "TAGS SURFACE");
});
void test("an override surface replaces tab content with no tab selected; contentKey wins", async () => {
  const { React, TabbedShellPage } = await loadRuntime();
  const override = <span>DRILL SURFACE</span>;
  const tree = TabbedShellPage({
    title: "Memorize",
    tabs: sentinelTabs(React),
    activeTabId: null,
    onTabSelect: () => { /* noop */ },
    children: override,
  });
  const overrideChildren = screenChildren(tree);
  const tabBar = overrideChildren[2];
  const slot = overrideChildren[4];
  assert.equal(tabBar.props.value, "", "no tab is selected while the override shows");
  assert.equal(slot.key, "override");
  assert.equal(slot.props.children, override);
  const keyed = TabbedShellPage({
    title: "Memorize",
    tabs: sentinelTabs(React),
    activeTabId: "verses",
    onTabSelect: () => { /* noop */ },
    contentKey: "verse-42",
  });
  assert.equal(
    screenChildren(keyed)[4].key,
    "verse-42",
    "the host's contentKey wins",
  );
});
void test("SSR: title, tab bar, and the active surface render; the inactive surface does not", async () => {
  const { React, TabbedShellPage } = await loadRuntime();
  const html = await renderToHtml(
    <TabbedShellPage
      title="Memorize"
      tabsLabel="Memorize sections"
      tabs={sentinelTabs(React)}
      activeTabId="verses"
      onTabSelect={() => { /* noop */ }}
    />,
  );
  assert.match(html, /Memorize/, "the app title renders");
  assert.match(html, /aria-label="Memorize sections"/, "the tab list is named");
  assert.match(html, /VERSES SURFACE/, "the active tab's content renders");
  assert.doesNotMatch(html, /SEARCH SURFACE/, "the inactive tab's content does not render");
});
void test("SSR: a pending surface shows the loading state; a failed one the boundary fallback", async () => {
  const { TabbedShellPage } = await loadRuntime();
  const pendingHtml = await renderToHtml(
    <TabbedShellPage
      title="Memorize"
      tabs={[
        {
          id: "search",
          label: "Search",
          content: <PendingContent />,
        },
      ]}
      activeTabId="search"
      onTabSelect={() => { /* noop */ }}
    />,
  );
  assert.match(
    pendingHtml,
    /name="SkeletonBone"/,
    "the slot's Suspense fallback is the skeleton composition (#278 tranche 3)",
  );
  assert.match(pendingHtml, /aria-busy/, "the skeleton fallback marks the slot busy");
  const failedHtml = await renderToHtml(
    <TabbedShellPage
      title="Memorize"
      tabs={[
        {
          id: "search",
          label: "Search",
          content: <FailingContent />,
        },
      ]}
      activeTabId="search"
      onTabSelect={() => { /* noop */ }}
      onReload={() => { /* noop */ }}
    />,
  );
  // renderToString never paints a class boundary's fallback
  // inside a Suspense boundary — it marks the segment for client
  // rendering, where ChunkErrorBoundary catches and shows its
  // fallback (the fallback copy and recovery are pinned by
  // ChunkErrorBoundary.test.ts; the composition that puts them
  // around the slot is pinned by LazySlot.test.ts). What SSR
  // proves here: the failure stays INSIDE the slot — the shell
  // and its tab bar render around the degraded segment.
  assert.match(failedHtml, /Switched to client rendering because the server rendering errored/);
  assert.match(failedHtml, /Memorize/, "the shell title renders around the failure");
  assert.match(failedHtml, /role="tablist"/, "the tab bar renders around the failure");
  assert.doesNotMatch(failedHtml, /SEARCH SURFACE/, "the failed content never renders");
});
void test("SSR: the link form renders real hrefs and the host's page content", async () => {
  const { TabbedShellPage } = await loadRuntime();
  const html = await renderToHtml(
    <TabbedShellPage
      variant="link"
      title="Memorize"
      tabsLabel="Memorize sections"
      tabs={[
        {
          id: "verses",
          label: "My verses",
          href: "/verses",
        },
        {
          id: "search",
          label: "Search",
          href: "/search",
        },
      ]}
      activeTabId="verses"
    >
      <span>CURRENT PAGE SURFACE</span>
    </TabbedShellPage>,
  );
  assert.match(html, /href="\/verses"/);
  assert.match(html, /href="\/search"/);
  assert.match(html, /aria-current="page"/, "the current page's tab is marked current");
  assert.match(html, /CURRENT PAGE SURFACE/, "the host's page renders through the slot");
});
void test("notice (#765): absent by default; when present it forwards message + action and the callback fires", async () => {
  const { React, TabbedShellPage, distViews, distWidgets } = await loadRuntime();
  const bare = TabbedShellPage({
    title: "Memorize",
    tabs: sentinelTabs(React),
    activeTabId: "verses",
    onTabSelect: () => { /* noop */ },
  });
  assert.equal(
    screenChildren(bare)[3],
    null,
    "no notice data — no notice renders between the tab bar and the content",
  );
  let presses = 0;
  const onPress = () => {
    presses += 1;
  };
  const withNotice = TabbedShellPage({
    title: "Memorize",
    tabs: sentinelTabs(React),
    activeTabId: "verses",
    onTabSelect: () => { /* noop */ },
    notice: {
      message: "Your verses could not be refreshed.",
      action: { label: "Try again", onPress },
    },
  });
  const noticeEl = screenChildren(withNotice)[3];
  assert.equal(noticeEl.type, distWidgets.Row, "the notice renders through the banner Row (#746)");
  const [messageEl, actionEl] = noticeEl.props.children as TestElement[];
  assert.equal(
    messageEl.type,
    distViews.StatusMessage,
    "the message renders through StatusMessage",
  );
  assert.equal(messageEl.props.message, "Your verses could not be refreshed.");
  assert.equal(actionEl.type, distWidgets.Button, "the notice action renders as a DS Button");
  assert.equal(actionEl.props.children, "Try again");
  assert.equal(actionEl.props.onPress, onPress, "the host callback is forwarded to the Button");
  actionEl.props.onPress();
  assert.equal(presses, 1, "the notice action callback fires");
});
void test("SSR: a notice renders its message and action above the content; content stays mounted", async () => {
  const { React, TabbedShellPage } = await loadRuntime();
  const html = await renderToHtml(
    <TabbedShellPage
      title="Memorize"
      tabs={sentinelTabs(React)}
      activeTabId="verses"
      onTabSelect={() => { /* noop */ }}
      notice={{
        message: "Your verses could not be refreshed.",
        action: { label: "Try again", onPress: () => { /* noop */ } },
      }}
    />,
  );
  assert.match(html, /Your verses could not be refreshed\./, "the notice message renders");
  assert.match(html, /Try again/, "the notice action label renders");
  assert.match(html, /role="status"/, "the notice keeps the polite live-region semantics");
  assert.match(html, /VERSES SURFACE/, "the tab content stays mounted under the notice");
});
void test("banners (#879): absent by default; when present the shell renders the banner views with the host data forwarded", async () => {
  const { React, TabbedShellPage, distViews } = await loadRuntime();
  const bare = TabbedShellPage({
    title: "Memorize",
    tabs: sentinelTabs(React),
    activeTabId: "verses",
    onTabSelect: () => { /* noop */ },
  });
  const bareChildren = screenChildren(bare);
  assert.equal(bareChildren[0], null, "no install banner data — no install banner renders");
  assert.equal(bareChildren[5], null, "no consent banner data — no consent banner renders");
  let accepts = 0;
  let dismissals = 0;
  const consentBanner = {
    messageBeforeLink: "We use cookies as described in our",
    linkLabel: "privacy policy",
    linkHref: "/privacy",
    messageAfterLink: ".",
    onAccept: () => {
      accepts += 1;
    },
    onDecline: () => { /* noop */ },
  };
  const installBanner = {
    message: "Get the app for the best experience.",
    links: [{ label: "App Store", href: "https://apps.example.test/install" }],
    onDismiss: () => {
      dismissals += 1;
    },
  };
  const withBanners = TabbedShellPage({
    title: "Memorize",
    tabs: sentinelTabs(React),
    activeTabId: "verses",
    onTabSelect: () => { /* noop */ },
    consentBanner,
    installBanner,
  });
  const children = screenChildren(withBanners);
  assert.equal(
    children[0].type,
    distViews.InstallBannerView,
    "the install banner renders through InstallBannerView",
  );
  assert.deepEqual(
    children[0].props,
    { ...installBanner, pinning: "flow" },
    "the install banner data crosses unchanged, rendered in flow above the top bar (#903)",
  );
  assert.equal(
    children[5].type,
    distViews.ConsentBannerView,
    "the consent banner renders through ConsentBannerView",
  );
  assert.deepEqual(children[5].props, consentBanner, "the consent banner data crosses unchanged");
  children[5].props.onAccept();
  children[0].props.onDismiss();
  assert.equal(accepts, 1, "the accept callback fires");
  assert.equal(dismissals, 1, "the dismiss callback fires");
});
