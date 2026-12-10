/**
 * Contract + behavior tests for AppShellPage (#437): the routed
 * app shell as a DS frame page, replacing the shell Eciperay's
 * hosts hand-rolled (its header, routed nav, and footer band).
 *
 * The contracts pinned here:
 * 1. The frame is exported from the pages barrel; its props and
 *    nav/action data are type aliases (the repo-wide rule,
 *    #214). Nav crosses as DATA: id + label + href + optional
 *    semantic kind (#880 — the top bar picks the glyph; hosts
 *    never pass an icon name) (the navigation rule: a nav item
 *    navigates, so it is a link — there is no callback nav
 *    form). Actions
 *    follow the href-vs-callback split: an `href` action
 *    navigates, an `onPress` action acts in place.
 * 2. The page composes DS components only — no direct Tamagui
 *    imports (#297's rule), no styling props, and NO
 *    ChunkErrorBoundary: content renders through the internal
 *    LazySlot view, so hosts never import the boundary. The
 *    header is the shared AppTopBar view — the same composition
 *    TabbedShellPage's header is aligned onto, so the two
 *    shells are one chrome.
 * 3. Behavior (element tree + SSR): the brand renders as a real
 *    link home; nav items render as links with the given hrefs
 *    and exactly the active item is marked current; header
 *    actions render in their two forms; the content renders
 *    through the slot, keyed by the active item (the boundary's
 *    keyed-remount contract), with the host's `contentKey`
 *    winning; a pending surface shows the DS loading state and
 *    a failed one stays inside the slot, shell intact around it.
 *
 * Converted from source scans to runtime checks in #733
 * tranche 6b: the page and the shared top bar are called
 * directly and their element trees inspected, and the built
 * pages barrel (dist/pages/index.d.ts — a built-artifact read,
 * not a source read) pins the export. The former type-shape
 * pins (nav/search/action type blocks, alias forms) and story
 * pins were deleted: prop shape is enforced by the TypeScript
 * build, and story coverage is pinned by the story-parity
 * tests (Stephen, 2026-11-20). The SearchField wiring inside
 * AppTopBar (submit/change props, accessible name) is
 * AppTopBar's own contract — AppTopBar calls hooks, so it
 * cannot be invoked directly here; the page-level forwarding
 * and SSR landmark tests below pin the page's half of it.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReactNode } from "react";

import { readRepoFile } from "../../../test/sourceRead.js";
import { loadVoiceRuntime } from "../../../test/ssrRuntime.js";
import {
  assertBannerNotice,
  assertContentShellTree,
  FailingContent,
  loadShellRuntimeBase,
  makeBannerTestData,
  PendingContent,
  renderShellToHtml as renderToHtml,
  shellScreenChildren as screenChildren,
  type ShellTestComponent,
  type ShellTestElement,
  type ShellTestRuntime,
} from "../../../test/shellRuntime.js";

void test("AppShellPage is exported from the built pages barrel", async () => {
  const { AppShellPage } = await loadRuntime();
  assert.equal(typeof AppShellPage, "function");
  const types = readRepoFile("dist/pages/index.d.ts");
  assert.match(types, /AppShellPage/);
  assert.match(types, /type AppShellPageProps/);
  assert.match(types, /type AppShellPageNavItem/);
  assert.match(types, /type AppShellPageAction/);
  assert.match(types, /type AppShellPageSearch/);
  assert.match(types, /type AppShellPageConsentBanner/);
  assert.match(types, /type AppShellPageInstallBanner/);
  assert.match(types, /type AppShellPageTabBar/);
  assert.match(types, /type AppShellPageFeedbackBubble/);
});

void test("the shell is BigFooterShell in content scroll mode around the plain ScreenContainer", async () => {
  const { AppShellPage, BigFooterShell, ScreenContainer } = await loadRuntime();
  const footer = { note: "host footer" };
  const tree = AppShellPage({
    brand: { label: "Eciperay", href: "/" },
    navItems: sentinelNav,
    activeItemId: "recipes",
    footer,
    children: <span>PAGE SURFACE</span>,
  });
  assertContentShellTree(tree, { BigFooterShell, ScreenContainer }, footer);
});

void test("the top bar is one shared chrome: TabbedShellPage renders it too", async () => {
  const { TabbedShellPage, distWidgets } = await loadRuntime();
  const tree = TabbedShellPage({
    title: "Memorize",
    tabs: [{ id: "verses", label: "My verses", content: <span>VERSES SURFACE</span> }],
    activeTabId: "verses",
    onTabSelect: () => {
      /* noop */
    },
  });
  const header = ((tree.props.children as TestElement).props.children as TestElement[])[1];
  assert.equal(
    header.type,
    distWidgets.AppTopBar,
    "the tabbed shell's header is the shared AppTopBar widget",
  );
  assert.deepEqual(header.props.brand, { label: "Memorize" }, "the title crosses as its brand");
});

// Runtime imports are lazy, like TabbedShellPage.test.ts: the
// page is loaded from its own module (the pages barrel is not
// Node-importable).
type TestElement = ShellTestElement;
type TestComponent = ShellTestComponent;
type TestRuntime = ShellTestRuntime<{
  AppShellPage: TestComponent;
  TabbedShellPage: TestComponent;
  VoiceProvider: (props: Record<string, unknown>) => ReactNode;
  fixtureVoice: { consentBannerView: { acceptLabel: string; declineLabel: string } };
}>;

let runtimePromise: Promise<TestRuntime> | undefined;
function loadRuntime(): Promise<TestRuntime> {
  runtimePromise ??= (async () => {
    const base = await loadShellRuntimeBase();
    const { VoiceProvider, fixtureVoice } = await loadVoiceRuntime();
    const { AppShellPage } =
      (await import("../../../dist/pages/eciperay/AppShellPage.js")) as Record<string, unknown>;
    const { TabbedShellPage } =
      (await import("../../../dist/pages/memorize/TabbedShellPage.js")) as Record<string, unknown>;
    return {
      ...base,
      AppShellPage: AppShellPage as TestComponent,
      TabbedShellPage: TabbedShellPage as TestComponent,
      VoiceProvider: VoiceProvider as TestRuntime["VoiceProvider"],
      fixtureVoice: fixtureVoice as TestRuntime["fixtureVoice"],
    } as TestRuntime;
  })();
  return runtimePromise;
}

const sentinelNav = [
  {
    id: "home",
    label: "Home",
    href: "/",
    kind: "home" as const,
  },
  {
    id: "recipes",
    label: "Recipes",
    href: "/recipes",
    kind: "recipes" as const,
  },
  {
    id: "profile",
    label: "Profile",
    href: "/profile",
  },
];
void test("the slot renders the page content, keyed by the active nav item; contentKey wins", async () => {
  const { AppShellPage, distViews, distWidgets } = await loadRuntime();
  const surface = <span>PAGE SURFACE</span>;
  const tree = AppShellPage({
    brand: {
      label: "Eciperay",
      href: "/",
    },
    navItems: sentinelNav,
    navLabel: "Eciperay sections",
    activeItemId: "recipes",
    children: surface,
  });
  assert.equal(tree.props.footer, undefined, "no footer data — no footer band (#410)");
  const [, topBarEl, , slot] = screenChildren(tree);
  assert.equal(topBarEl.type, distWidgets.AppTopBar, "the header is the shared top-bar widget");
  assert.deepEqual(topBarEl.props.brand, {
    label: "Eciperay",
    href: "/",
  });
  assert.deepEqual(topBarEl.props.navItems, sentinelNav);
  assert.equal(topBarEl.props.activeItemId, "recipes");
  assert.equal(topBarEl.props.navLabel, "Eciperay sections");
  assert.equal(slot.type, distViews.LazySlot);
  assert.equal(slot.key, "recipes", "the slot is keyed by the active surface");
  assert.equal(slot.props.children, surface);
  const keyed = AppShellPage({
    brand: {
      label: "Eciperay",
      href: "/",
    },
    navItems: sentinelNav,
    activeItemId: "recipes",
    contentKey: "recipe-42",
    children: surface,
  });
  assert.equal(screenChildren(keyed)[3].key, "recipe-42", "the host's contentKey wins");
});
void test("SSR: brand and nav render as real links; exactly the active item is current", async () => {
  const { AppShellPage } = await loadRuntime();
  const html = await renderToHtml(
    <AppShellPage
      brand={{
        label: "Eciperay",
        href: "/",
      }}
      navItems={sentinelNav}
      navLabel="Eciperay sections"
      activeItemId="recipes"
      actions={[
        {
          id: "sign-in",
          label: "Sign in",
          href: "/sign-in",
        },
        {
          id: "sign-out",
          label: "Sign out",
          onPress: () => {
            /* noop */
          },
        },
      ]}
    >
      <span>PAGE SURFACE</span>
    </AppShellPage>,
  );
  assert.match(html, /href="\/"/, "the brand is a real link home");
  assert.match(html, /href="\/recipes"/, "nav items render their hrefs");
  assert.match(html, /href="\/profile"/, "nav items render their hrefs");
  assert.match(html, /aria-label="Eciperay sections"/, "the nav list is named");
  const currents = html.match(/aria-current="page"/g) ?? [];
  assert.equal(currents.length, 1, "exactly one nav item is marked current");
  assert.match(html, /href="\/sign-in"/, "an href action renders the link form");
  assert.match(html, /Sign out/, "a callback action renders the button form");
  assert.match(html, /PAGE SURFACE/, "the page content renders through the slot");
  assert.doesNotMatch(html, /contentinfo/, "no footer data — no footer band");
});
void test("the page forwards the standard header data alongside the contextual header (#1069)", async () => {
  const { AppShellPage } = await loadRuntime();
  const contextualHeader = {
    title: "Recipe",
    back: { href: "/recipes" },
  };
  const tree = AppShellPage({
    brand: { label: "Eciperay", href: "/" },
    navItems: sentinelNav,
    navLabel: "Eciperay sections",
    activeItemId: "recipes",
    contextualHeader,
    children: <span>PAGE SURFACE</span>,
  });
  const [, headerEl] = screenChildren(tree);
  assert.deepEqual(headerEl.props.header, contextualHeader, "the contextual data crosses as-is");
  assert.deepEqual(
    (headerEl.props.standard as Record<string, unknown>).brand,
    { label: "Eciperay", href: "/" },
    "the brand crosses as the standard header's data",
  );
  assert.deepEqual(
    (headerEl.props.standard as Record<string, unknown>).navItems,
    sentinelNav,
    "the nav crosses as the standard header's data",
  );
  const bare = AppShellPage({
    contextualHeader,
    children: <span>PAGE SURFACE</span>,
  });
  assert.equal(
    screenChildren(bare)[1].props.standard,
    null,
    "no brand supplied — no standard header data, so the slim bar renders at every width",
  );
});
void test("SSR: web at desktop width renders the standard header when a contextual header is supplied (#1069)", async () => {
  const { AppShellPage, VoiceProvider, fixtureVoice } = await loadRuntime();
  const html = await renderToHtml(
    <VoiceProvider voice={fixtureVoice}>
      <AppShellPage
        brand={{ label: "Eciperay", href: "/" }}
        navItems={sentinelNav}
        navLabel="Eciperay sections"
        activeItemId="recipes"
        contextualHeader={{
          title: "Recipe",
          back: { href: "/recipes" },
          favorite: {
            isFavorite: false,
            onPress: () => {
              /* noop */
            },
          },
        }}
      >
        <span>PAGE SURFACE</span>
      </AppShellPage>
    </VoiceProvider>,
  );
  assert.match(html, /aria-label="Eciperay sections"/, "the standard nav renders at desktop width");
  assert.match(html, /href="\/profile"/, "the standard nav items render at desktop width");
  assert.doesNotMatch(
    html,
    /aria-label="Add to favorites"/,
    "the slim bar's favorite action does not render at desktop width",
  );
  assert.match(html, /PAGE SURFACE/, "the page content renders through the slot");
});
void test("SSR: the contextual header renders the slim bar and no standard chrome when no standard header data is supplied (#974, #1069)", async () => {
  const { AppShellPage, VoiceProvider, fixtureVoice } = await loadRuntime();
  const html = await renderToHtml(
    <VoiceProvider voice={fixtureVoice}>
      <AppShellPage
        contextualHeader={{
          title: "Recipe",
          back: { href: "/recipes" },
          share: {
            onPress: () => {
              /* noop */
            },
          },
          favorite: {
            isFavorite: true,
            onPress: () => {
              /* noop */
            },
          },
        }}
      >
        <span>PAGE SURFACE</span>
      </AppShellPage>
    </VoiceProvider>,
  );
  assert.match(html, /href="\/recipes"/, "the back link carries its href");
  assert.match(html, /Recipe/, "the page title renders");
  assert.match(html, /aria-label="Share"/, "the share action is an icon button named Share");
  assert.match(
    html,
    /aria-label="Remove from favorites"/,
    "the favorite action names its toggled state",
  );
  assert.doesNotMatch(html, /Eciperay sections/, "no nav renders in the slim bar");
  assert.match(html, /PAGE SURFACE/, "the page content renders through the slot");
});
void test("search data forwards from the page to the top bar; SSR renders the landmark field", async () => {
  const { AppShellPage } = await loadRuntime();
  const search = {
    label: "Search recipes",
    placeholder: "Search recipes",
    value: "soup",
    onValueChange: () => {
      /* noop */
    },
    onSubmit: () => {
      /* noop */
    },
  };
  const tree = AppShellPage({
    brand: {
      label: "Eciperay",
      href: "/",
    },
    navItems: sentinelNav,
    activeItemId: "recipes",
    search,
    children: <span>PAGE SURFACE</span>,
  });
  const [, topBarEl] = screenChildren(tree);
  assert.deepEqual(topBarEl.props.search, search, "the page forwards search data to the bar");
  const bare = AppShellPage({
    brand: {
      label: "Eciperay",
      href: "/",
    },
    navItems: sentinelNav,
    activeItemId: "recipes",
    children: <span>PAGE SURFACE</span>,
  });
  assert.equal(
    screenChildren(bare)[1].props.search,
    undefined,
    "no search data — no search in the bar",
  );
  const html = await renderToHtml(
    <AppShellPage
      brand={{
        label: "Eciperay",
        href: "/",
      }}
      navItems={sentinelNav}
      activeItemId="recipes"
      search={search}
    >
      <span>PAGE SURFACE</span>
    </AppShellPage>,
  );
  assert.match(html, /role="search"/, "the field renders inside a search landmark");
  assert.match(html, /aria-label="Search recipes"/, "the input's accessible name is the label");
  assert.match(html, /value="soup"/, "the controlled value renders");
  const bareHtml = await renderToHtml(
    <AppShellPage
      brand={{
        label: "Eciperay",
        href: "/",
      }}
      navItems={sentinelNav}
      activeItemId="recipes"
    >
      <span>PAGE SURFACE</span>
    </AppShellPage>,
  );
  assert.doesNotMatch(bareHtml, /role="search"/, "no search data — no landmark renders");
});
void test("SSR: footer data renders the one BigFooter band", async () => {
  const { AppShellPage } = await loadRuntime();
  const html = await renderToHtml(
    <AppShellPage
      brand={{
        label: "Eciperay",
        href: "/",
      }}
      navItems={sentinelNav}
      activeItemId="home"
      footer={{
        brand: {
          label: "Eciperay",
          href: "/",
        },
        columns: [
          {
            title: "Product",
            links: [
              {
                label: "Recipes",
                href: "/recipes",
              },
            ],
          },
        ],
        storeLinks: [],
        socialLinks: [],
      }}
    >
      <span>PAGE SURFACE</span>
    </AppShellPage>,
  );
  assert.match(html, /contentinfo/, "the footer band renders");
  assert.match(html, /Product/, "the footer columns render");
});
void test("SSR: a pending surface shows the loading state; a failed one stays in the slot", async () => {
  const { AppShellPage } = await loadRuntime();
  const pendingHtml = await renderToHtml(
    <AppShellPage
      brand={{
        label: "Eciperay",
        href: "/",
      }}
      navItems={sentinelNav}
      activeItemId="recipes"
    >
      <PendingContent />
    </AppShellPage>,
  );
  assert.match(
    pendingHtml,
    /name="SkeletonBone"/,
    "the slot's Suspense fallback is the skeleton composition (#278 tranche 3)",
  );
  assert.match(pendingHtml, /aria-busy/, "the skeleton fallback marks the slot busy");
  const failedHtml = await renderToHtml(
    <AppShellPage
      brand={{
        label: "Eciperay",
        href: "/",
      }}
      navItems={sentinelNav}
      activeItemId="recipes"
      onReload={() => {
        /* noop */
      }}
    >
      <FailingContent />
    </AppShellPage>,
  );
  // As in TabbedShellPage.test.ts: SSR marks the errored segment
  // for client rendering; what it proves here is the failure
  // stays INSIDE the slot — the shell renders around it.
  assert.match(failedHtml, /Switched to client rendering because the server rendering errored/);
  assert.match(failedHtml, /Eciperay/, "the shell brand renders around the failure");
  assert.match(failedHtml, /href="\/recipes"/, "the nav renders around the failure");
});
void test("notice (#765): absent by default; when present it forwards message + action and the callback fires", async () => {
  const { AppShellPage, distViews, distWidgets } = await loadRuntime();
  const bare = AppShellPage({
    brand: { label: "Eciperay", href: "/" },
    navItems: sentinelNav,
    activeItemId: "recipes",
    children: <span>PAGE SURFACE</span>,
  });
  assert.equal(
    screenChildren(bare)[2],
    null,
    "no notice data — no notice renders between the top bar and the content",
  );
  let presses = 0;
  const onPress = () => {
    presses += 1;
  };
  const withNotice = AppShellPage({
    brand: { label: "Eciperay", href: "/" },
    navItems: sentinelNav,
    activeItemId: "recipes",
    notice: {
      message: "Your profile could not be loaded.",
      action: { label: "Try again", onPress },
    },
    children: <span>PAGE SURFACE</span>,
  });
  const noticeEl = screenChildren(withNotice)[2];
  const actionEl = assertBannerNotice({
    noticeEl,
    widgets: distWidgets,
    views: distViews,
    message: "Your profile could not be loaded.",
    onPress,
  });
  actionEl.props.onPress();
  assert.equal(presses, 1, "the notice action callback fires");
  const messageOnly = AppShellPage({
    brand: { label: "Eciperay", href: "/" },
    navItems: sentinelNav,
    activeItemId: "recipes",
    notice: { message: "Your profile could not be loaded." },
    children: <span>PAGE SURFACE</span>,
  });
  assert.equal(
    (screenChildren(messageOnly)[2].props.children as TestElement[])[1],
    null,
    "a notice without an action renders no Button",
  );
});
void test("SSR: a notice renders its message and action above the content; content stays mounted", async () => {
  const { AppShellPage } = await loadRuntime();
  const html = await renderToHtml(
    <AppShellPage
      brand={{ label: "Eciperay", href: "/" }}
      navItems={sentinelNav}
      activeItemId="recipes"
      notice={{
        message: "Your profile could not be loaded.",
        action: {
          label: "Try again",
          onPress: () => {
            /* noop */
          },
        },
      }}
    >
      <span>PAGE SURFACE</span>
    </AppShellPage>,
  );
  assert.match(html, /Your profile could not be loaded\./, "the notice message renders");
  assert.match(html, /Try again/, "the notice action label renders");
  assert.match(html, /role="status"/, "the notice keeps the polite live-region semantics");
  assert.match(html, /PAGE SURFACE/, "the page content stays mounted under the notice");
});
void test("banners (#879): absent by default; when present the shell renders the banner views with the host data forwarded", async () => {
  const { AppShellPage, distViews } = await loadRuntime();
  const bare = AppShellPage({
    brand: { label: "Eciperay", href: "/" },
    navItems: sentinelNav,
    activeItemId: "recipes",
    children: <span>PAGE SURFACE</span>,
  });
  const bareChildren = screenChildren(bare);
  assert.equal(bareChildren[0], null, "no install banner data — no install banner renders");
  assert.equal(bareChildren[4], null, "no consent banner data — no consent banner renders");
  const { consentBanner, installBanner, counts } = makeBannerTestData();
  const withBanners = AppShellPage({
    brand: { label: "Eciperay", href: "/" },
    navItems: sentinelNav,
    activeItemId: "recipes",
    consentBanner,
    installBanner,
    children: <span>PAGE SURFACE</span>,
  });
  const children = screenChildren(withBanners);
  const installEl = children[0];
  const consentEl = children[4];
  assert.equal(
    installEl.type,
    distViews.InstallBannerView,
    "the install banner renders through InstallBannerView",
  );
  assert.deepEqual(
    installEl.props,
    { ...installBanner, pinning: "flow" },
    "the install banner data crosses unchanged, rendered in flow above the top bar (#903)",
  );
  assert.equal(
    consentEl.type,
    distViews.ConsentBannerView,
    "the consent banner renders through ConsentBannerView",
  );
  assert.deepEqual(consentEl.props, consentBanner, "the consent banner data crosses unchanged");
  consentEl.props.onAccept();
  consentEl.props.onDecline();
  installEl.props.onDismiss();
  assert.equal(counts.accepts, 1, "the accept callback fires");
  assert.equal(counts.declines, 1, "the decline callback fires");
  assert.equal(counts.dismissals, 1, "the dismiss callback fires");
});
void test("feedback bubble (#1046): absent by default; when present the shell renders FeedbackBubbleView with the host data and form slot forwarded", async () => {
  const { AppShellPage, distViews } = await loadRuntime();
  const bare = AppShellPage({
    brand: { label: "Eciperay", href: "/" },
    navItems: sentinelNav,
    activeItemId: "recipes",
    children: <span>PAGE SURFACE</span>,
  });
  assert.equal(
    screenChildren(bare)[6],
    null,
    "no feedback bubble data — no bubble renders",
  );
  let toggles = 0;
  const form = <span>FEEDBACK FORM</span>;
  const feedbackBubble = {
    open: true,
    onToggle: () => {
      toggles += 1;
    },
    children: form,
  };
  const withBubble = AppShellPage({
    brand: { label: "Eciperay", href: "/" },
    navItems: sentinelNav,
    activeItemId: "recipes",
    feedbackBubble,
    children: <span>PAGE SURFACE</span>,
  });
  const bubbleEl = screenChildren(withBubble)[6] as unknown as TestElement;
  assert.equal(
    bubbleEl.type,
    distViews.FeedbackBubbleView,
    "the feedback bubble renders through FeedbackBubbleView",
  );
  assert.deepEqual(
    bubbleEl.props,
    feedbackBubble,
    "the bubble data, toggle, and form slot cross unchanged",
  );
  (bubbleEl.props as { onToggle: () => void }).onToggle();
  assert.equal(toggles, 1, "the toggle callback fires");
});
void test("SSR: banners render their copy, the policy link, and the voice-default action labels", async () => {
  const {
    AppShellPage,
    renderToString,
    TamaguiProvider,
    createTamaguiConfig,
    baseTheme,
    VoiceProvider,
    fixtureVoice,
  } = await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  const html = renderToString(
    <TamaguiProvider config={config} defaultTheme="light">
      <VoiceProvider voice={fixtureVoice}>
        <AppShellPage
          brand={{ label: "Eciperay", href: "/" }}
          navItems={sentinelNav}
          activeItemId="recipes"
          consentBanner={{
            messageBeforeLink: "We use cookies as described in our",
            linkLabel: "privacy policy",
            linkHref: "/privacy",
            messageAfterLink: ".",
            onAccept: () => {
              /* noop */
            },
            onDecline: () => {
              /* noop */
            },
          }}
          installBanner={{
            message: "Get the app for the best experience.",
            links: [{ label: "App Store", href: "https://apps.example.test/install" }],
            onDismiss: () => {
              /* noop */
            },
          }}
        >
          <span>PAGE SURFACE</span>
        </AppShellPage>
      </VoiceProvider>
    </TamaguiProvider>,
  );
  assert.match(html, /We use cookies as described in our/, "the consent message renders");
  assert.match(html, /href="\/privacy"/, "the policy link is a real link with its href");
  assert.match(html, /privacy policy/, "the policy link label renders");
  assert.ok(
    html.includes(fixtureVoice.consentBannerView.acceptLabel),
    "the accept label defaults to the voice object",
  );
  assert.ok(
    html.includes(fixtureVoice.consentBannerView.declineLabel),
    "the decline label defaults to the voice object",
  );
  assert.match(html, /Get the app for the best experience\./, "the install message renders");
  assert.match(
    html,
    /href="https:\/\/apps\.example\.test\/install"/,
    "the store link is a real link with its href",
  );
  assert.match(html, /PAGE SURFACE/, "the page content stays mounted under the banners");
});
void test("immersive tabBar (#1181): override surface replaces content, tab bar suppressed, no tab selected", async () => {
  const { AppShellPage } = await loadRuntime();
  const immersive = <span>DRILL SURFACE</span>;
  const tabs = [
    { id: "verses", type: "verses" as const, label: "My verses" },
    { id: "search", type: "find" as const, label: "Search" },
    { id: "review", type: "review" as const, label: "Review" },
    { id: "settings", type: "settings" as const, label: "Settings" },
  ];
  const tree = AppShellPage({
    brand: { label: "Emindray", href: "/" },
    navItems: [],
    activeItemId: null,
    tabBar: {
      tabs,
      activeTabId: null,
      onTabSelect: () => {
        /* noop */
      },
      label: "Emindray sections",
      presentation: "immersive",
      immersiveContent: immersive,
    },
    children: <span>PAGE SURFACE</span>,
  });
  const children = screenChildren(tree);
  const slot = children[3];
  assert.equal(slot.props.children, immersive, "the override surface renders through the slot");
  assert.equal(slot.key, "immersive", "the slot is keyed by the immersive surface");
  assert.equal(children[5], null, "the tab bar is suppressed in the immersive presentation");
  const standard = AppShellPage({
    brand: { label: "Emindray", href: "/" },
    navItems: [],
    activeItemId: null,
    tabBar: {
      tabs,
      activeTabId: null,
      onTabSelect: () => {
        /* noop */
      },
      label: "Emindray sections",
      presentation: "immersive",
    },
    children: <span>PAGE SURFACE</span>,
  });
  assert.notEqual(
    screenChildren(standard)[5],
    null,
    "immersive without an override surface is not immersive — the bar renders",
  );
});
