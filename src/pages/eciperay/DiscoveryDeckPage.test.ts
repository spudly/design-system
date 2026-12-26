/**
 * Contract + behavior tests for DiscoveryDeckPage (#1312, the
 * R-DS tranche for eciperay#794): the discovery swipe deck's
 * presentation, extracted from the eciperay host's
 * DiscoveryDeckView into @spudly/ui like the other migrated
 * pages.
 *
 * The contracts pinned here:
 * 1. The page ships from its built per-component page module
 *    (the ./pages/eciperay/DiscoveryDeckPage subpath), with its
 *    item / labels / props types on the built declarations.
 * 2. Presentation is data + callbacks only: the current card
 *    renders through the DS DiscoveryCard (title / imageUrl /
 *    href — no subtitle, #1205), and every action is a DS
 *    Button whose accessible name names the recipe and whose
 *    press reports the matching bare intent.
 * 3. The signal semantics stay host-side: no dwell threshold
 *    (4000 / 1500), dwell clock, or signal vocabulary appears
 *    in the page's built declarations or behavior — the host
 *    screen turns onSkip / onOpenDetail into signals. The one
 *    gesture the page owns is presentation: a swipe up past
 *    50dp reports onSkip; short, downward, and start-less
 *    touches do not.
 * 4. The states: loading names itself and still offers Close;
 *    error renders the shared error Alert carrying the host's
 *    message and a Retry action reporting onRetry; empty
 *    renders the host's caught-up copy and Close.
 * 5. DiscoveryDeckToggle renders a labeled button whose press
 *    reports onOpen.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readRepoFile } from "../../../test/sourceRead.js";
import { loadPageRuntime } from "../../../test/pageRuntime.js";
import { findBehaviorElements, type BehaviorElement } from "../../../test/elementTree.js";

function loadRuntime(): Promise<Record<string, unknown>> {
  return loadPageRuntime(async () => {
    const page = (await import("../../../dist/pages/eciperay/DiscoveryDeckPage.js")) as Record<
      string,
      unknown
    >;
    const card = (await import("../../../dist/widgets/content/DiscoveryCard.js")) as Record<
      string,
      unknown
    >;
    return {
      DiscoveryDeckPage: page.DiscoveryDeckPage,
      DiscoveryDeckToggle: page.DiscoveryDeckToggle,
      DiscoveryCard: card.DiscoveryCard,
    };
  });
}

type PageFn = (props: Record<string, unknown>) => unknown;

const item = {
  id: "recipe-1",
  title: "Pasta",
  subtitle: "By Pat Public · ★ 4.5",
  imageUrl: null,
  href: "https://www.eciperay.com/recipe/recipe-1/pasta",
};

const labels = {
  toggle: "Swipe deck",
  close: "Close",
  loading: "Loading recipes…",
  retry: "Try again",
  emptyTitle: "You're all caught up",
  emptyBody: "Save recipes or follow authors to surface more recipes here.",
  view: "View",
  save: "Save",
  notInterested: "Not interested",
  skip: "Skip",
  viewLabel: (title: string) => `View ${title}`,
  saveLabel: (title: string) => `Save ${title}`,
  hideLabel: (title: string) => `Not interested in ${title}`,
  skipLabel: (title: string) => `Skip ${title}`,
};

function handlers() {
  const calls: Record<string, number> = {};
  const make = (name: string) => () => {
    calls[name] = (calls[name] ?? 0) + 1;
  };
  return {
    calls,
    props: {
      onRetry: make("onRetry"),
      onLike: make("onLike"),
      onDislike: make("onDislike"),
      onSkip: make("onSkip"),
      onOpenDetail: make("onOpenDetail"),
      onClose: make("onClose"),
    },
  };
}

function buttons(runtime: Record<string, unknown>, tree: unknown): BehaviorElement[] {
  return findBehaviorElements(tree).filter((element) => element.type === runtime.Button);
}

function buttonByLabel(runtime: Record<string, unknown>, tree: unknown, label: string) {
  const found = buttons(runtime, tree).find((element) => element.props.accessibilityLabel === label);
  assert.ok(found, `a button named "${label}" renders`);
  return found;
}

void test("DiscoveryDeckPage is exported from its built per-component page module (#1312)", async () => {
  const runtime = await loadRuntime();
  assert.equal(typeof runtime.DiscoveryDeckPage, "function");
  assert.equal(typeof runtime.DiscoveryDeckToggle, "function");
  const types = readRepoFile("dist/pages/eciperay/DiscoveryDeckPage.d.ts");
  assert.match(types, /DiscoveryDeckPage/);
  assert.match(types, /DiscoveryDeckItem/);
  assert.match(types, /DiscoveryDeckLabels/);
  assert.match(types, /DiscoveryDeckToggle/);
});

void test("the signal semantics stay host-side: no dwell thresholds or signal vocabulary in the built page (#1312)", async () => {
  const types = readRepoFile("dist/pages/eciperay/DiscoveryDeckPage.d.ts");
  assert.doesNotMatch(types, /4000|1500|dwell|signal/i);
});

void test("the card state renders the DS DiscoveryCard with title, image and href — and no subtitle (#1312)", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.DiscoveryDeckPage as PageFn;
  const h = handlers();
  const tree = Page({ item, isLoading: false, errorMessage: null, labels, ...h.props });
  const cards = findBehaviorElements(tree).filter((element) => element.type === runtime.DiscoveryCard);
  assert.equal(cards.length, 1, "exactly one DiscoveryCard renders");
  assert.equal(cards[0]?.props.title, "Pasta");
  assert.equal(cards[0]?.props.imageUrl, null);
  assert.equal(cards[0]?.props.href, item.href);
  assert.equal(cards[0]?.props.subtitle, undefined, "DiscoveryCard carries no subtitle (#1205)");
});

void test("each action button names its recipe and reports its bare intent (#1312)", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.DiscoveryDeckPage as PageFn;
  const h = handlers();
  const tree = Page({ item, isLoading: false, errorMessage: null, labels, ...h.props });
  const cases: [string, string][] = [
    ["View Pasta", "onOpenDetail"],
    ["Save Pasta", "onLike"],
    ["Not interested in Pasta", "onDislike"],
    ["Skip Pasta", "onSkip"],
    ["Close", "onClose"],
  ];
  for (const [label, name] of cases) {
    const button = buttonByLabel(runtime, tree, label);
    (button.props.onPress as () => void)();
    assert.equal(h.calls[name], 1, `pressing "${label}" reports ${name} once`);
  }
});

void test("a swipe up past the threshold reports onSkip; short, downward, and start-less touches do not (#1312)", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.DiscoveryDeckPage as PageFn;
  const h = handlers();
  const tree = Page({ item, isLoading: false, errorMessage: null, labels, ...h.props });
  const deck = findBehaviorElements(tree).find((element) => element.props.testID === "discovery-deck");
  assert.ok(deck, "the deck container renders");
  const start = deck.props.onTouchStart as (event: unknown) => void;
  const end = deck.props.onTouchEnd as (event: unknown) => void;
  end({ nativeEvent: { pageY: 100 } });
  assert.equal(h.calls.onSkip ?? 0, 0, "a touch end with no start does not skip");
  start({ nativeEvent: { pageY: 300 } });
  end({ nativeEvent: { pageY: 280 } });
  assert.equal(h.calls.onSkip ?? 0, 0, "a short touch does not skip");
  start({ nativeEvent: { pageY: 100 } });
  end({ nativeEvent: { pageY: 300 } });
  assert.equal(h.calls.onSkip ?? 0, 0, "a swipe down does not skip");
  start({ nativeEvent: { pageY: 300 } });
  end({ nativeEvent: { pageY: 200 } });
  assert.equal(h.calls.onSkip, 1, "a swipe up past 50dp skips once");
});

void test("the loading state names itself and still offers Close (#1312)", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.DiscoveryDeckPage as PageFn;
  const h = handlers();
  const tree = Page({ item: null, isLoading: true, errorMessage: null, labels, ...h.props });
  const texts = findBehaviorElements(tree)
    .map((element) => element.props.children)
    .filter((child): child is string => typeof child === "string");
  assert.ok(texts.includes("Loading recipes…"), "the loading text renders");
  assert.ok(
    !findBehaviorElements(tree).some((element) => element.type === runtime.DiscoveryCard),
    "no card renders while loading",
  );
  (buttonByLabel(runtime, tree, "Close").props.onPress as () => void)();
  assert.equal(h.calls.onClose, 1);
});

void test("the error state renders the error Alert with the host's message and a Retry action (#1312)", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.DiscoveryDeckPage as PageFn;
  const h = handlers();
  const tree = Page({
    item: null,
    isLoading: false,
    errorMessage: "Couldn't load recipes.",
    labels,
    ...h.props,
  });
  const alert = findBehaviorElements(tree).find((element) => element.type === runtime.Alert);
  assert.ok(alert, "the error state renders the shared Alert");
  assert.equal(alert.props.severity, "error");
  assert.equal(alert.props.message, "Couldn't load recipes.");
  const actions = alert.props.actions as { label: string; onPress: () => void }[];
  assert.equal(actions.length, 1);
  assert.equal(actions[0]?.label, "Try again");
  actions[0]?.onPress();
  assert.equal(h.calls.onRetry, 1, "the Retry action reports onRetry");
});

void test("the empty state renders the host's caught-up copy and Close, with no card (#1312)", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.DiscoveryDeckPage as PageFn;
  const h = handlers();
  const tree = Page({ item: null, isLoading: false, errorMessage: null, labels, ...h.props });
  const texts = findBehaviorElements(tree)
    .map((element) => element.props.children)
    .filter((child): child is string => typeof child === "string");
  assert.ok(texts.includes("You're all caught up"));
  assert.ok(texts.includes("Save recipes or follow authors to surface more recipes here."));
  assert.ok(
    !findBehaviorElements(tree).some((element) => element.type === runtime.DiscoveryCard),
    "no card renders when the deck is exhausted",
  );
  (buttonByLabel(runtime, tree, "Close").props.onPress as () => void)();
  assert.equal(h.calls.onClose, 1);
});

void test("DiscoveryDeckToggle renders a labeled button whose press reports onOpen (#1312)", async () => {
  const runtime = await loadRuntime();
  const Toggle = runtime.DiscoveryDeckToggle as PageFn;
  let opens = 0;
  const tree = Toggle({
    label: "Swipe deck",
    onOpen: () => {
      opens += 1;
    },
  });
  const button = buttonByLabel(runtime, tree, "Swipe deck");
  (button.props.onPress as () => void)();
  assert.equal(opens, 1);
});

void test("the SSR card state carries the title and the action labels (#1312)", async () => {
  const runtime = await loadRuntime();
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const h = handlers();
  const html = await renderToHtml(
    React.createElement(runtime.DiscoveryDeckPage as never, {
      item,
      isLoading: false,
      errorMessage: null,
      labels,
      ...h.props,
    }),
  );
  assert.match(html, /Pasta/);
  assert.match(html, /Save/);
  assert.match(html, /Not interested/);
  assert.match(html, /Skip/);
  assert.match(html, /Close/);
});
