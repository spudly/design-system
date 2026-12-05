/**
 * Contract test for the shared catalog pagination pattern
 * (spudly/design-system#285): useCatalogPagination, used by both
 * catalog pages — RecipesPage and DiscoverPage.
 *
 * Background: VirtualizedList fires onEndReached once per
 * distinct content length (its _sentEndForContentLength
 * sentinel). When a fetched page adds no new visible rows and
 * nothing else changes the rendered height, the signal cannot
 * fire again and pagination stalls until the user scrolls away
 * and back, even though the host still has a continuation.
 * RecipesPage wired plain onEndReached={onLoadMore} (the stall
 * in full); DiscoverPage (#275) had a mounted-but-guarded
 * handler (no duplicates, no gate-induced stall) but the same
 * no-new-rows stall. The fix is ONE shared pattern, not two
 * local ones, so the catalogs cannot diverge:
 *
 * 1. Mount gate: the handler is undefined unless pagination may
 *    run (canPaginate + a host onLoadMore).
 * 2. Fetch guard: while isFetchingNextPage is set the handler
 *    stays mounted and swallows the request — no duplicate
 *    in-flight requests.
 * 3. Fetch-completion re-arm: on the isFetchingNextPage
 *    true-to-false edge, if the fetch began at the list's end
 *    and the item count is unchanged, onLoadMore fires once
 *    more — independent of any footer measurement, so
 *    consecutive no-new-rows pages paginate through with no
 *    scroll-away. A fetch that added rows clears the end latch
 *    (the list's own content-length change re-arms it).
 * 4. Initial-fire guard (#570): no onLoadMore before pagination
 *    is armed by a real scroll or a layout signal showing
 *    content exceeding the viewport; a swallowed signal is
 *    re-evaluated if a later layout signal arms pagination
 *    while the laid-out end is still within the threshold.
 *
 * Converted from source scans to runtime checks in #981: the
 * hook is driven through a probe component rendered with
 * react-dom/server, the returned handlers are captured and
 * invoked directly, and onLoadMore calls are counted. That pins
 * the mount gate, the returned threshold, the fetch guard, the
 * initial-fire guard (scroll / scroll-signal / layout arming),
 * and the suppressed-signal re-evaluation.
 *
 * Deleted: the fetch-completion re-arm pins — the re-arm runs
 * inside useEffect, which the server renderer available to this
 * suite never executes, so its edge behavior is not
 * runtime-observable in this harness (the handler-side guards
 * that feed it are pinned here); the RecipesPage wiring scans
 * (the page's hook wiring is pinned by RecipesPage's own test
 * file, src/pages/eciperay/RecipesPage.test.ts) and the
 * BoundedList forwarding scans (pinned by
 * src/pages/shared/BoundedList.test.ts); and the type-shape
 * scans (the option/return types are enforced by the TypeScript
 * build, not a test — the returned object's runtime shape is
 * asserted by the probe tests).
 */
import assert from "node:assert/strict";
import { test } from "node:test";

type PaginationOptions = {
  onLoadMore?: (() => void) | undefined;
  isFetchingNextPage?: boolean;
  itemCount: number;
  canPaginate?: boolean;
  endReachedThreshold?: number;
};

type ScrollEvent = {
  nativeEvent: {
    contentOffset: { y: number };
    contentSize: { height: number };
    layoutMeasurement: { height: number };
  };
};

type CatalogPagination = {
  onEndReached: (() => void) | undefined;
  onScroll: (event: ScrollEvent) => void;
  onEndReachedThreshold: number;
  onLayout: (event: { nativeEvent: { layout: { height: number } } }) => void;
  onContentSizeChange: (width: number, height: number) => void;
  onScrollSignal: () => void;
};

type Hook = (options: PaginationOptions) => CatalogPagination;

const hookModule = (await import("../../../dist/pages/shared/useCatalogPagination.js")) as {
  useCatalogPagination: Hook;
};
const { useCatalogPagination } = hookModule;

type ProbeRuntime = {
  React: typeof import("react");
  renderToString: (element: import("react").ReactNode) => string;
};

let probeRuntimePromise: Promise<ProbeRuntime> | undefined;

/**
 * The probe's runtime: React + react-dom/server only, loaded
 * directly instead of through the shared SSR core. The hook's
 * built module imports nothing but React, while the SSR core
 * also loads Tamagui and the whole internal dist surface —
 * whose module graph reaches react-native-svg and with it
 * react-native, whose Flow-typed source the test loader cannot
 * transform. Loading only what the probe needs keeps this file
 * out of that chain entirely.
 */
function loadProbeRuntime(): Promise<ProbeRuntime> {
  probeRuntimePromise ??= (async () => {
    const reactModule = await import("react");
    const React = reactModule.default;
    const { renderToString } = (await import("react-dom/server")) as {
      renderToString: ProbeRuntime["renderToString"];
    };
    return { React, renderToString };
  })();
  return probeRuntimePromise;
}

/**
 * Render a probe component that captures the hook's return for
 * one options object. Each capture is a fresh render, so the
 * hook's refs start clean; the captured handlers are then
 * invoked directly to drive the pattern.
 */
async function capture(options: PaginationOptions): Promise<CatalogPagination> {
  const { React, renderToString } = await loadProbeRuntime();
  let captured: CatalogPagination | undefined;
  function Probe(): null {
    captured = useCatalogPagination(options);
    return null;
  }
  renderToString(React.createElement(Probe));
  if (captured === undefined) throw new Error("the probe did not render");
  return captured;
}

function scrollEvent(y: number, contentHeight: number, visibleHeight: number): ScrollEvent {
  return {
    nativeEvent: {
      contentOffset: { y },
      contentSize: { height: contentHeight },
      layoutMeasurement: { height: visibleHeight },
    },
  };
}

void test("the shared hook is exported from the built pages module", () => {
  assert.equal(typeof useCatalogPagination, "function");
});

void test("the mount gate: the handler is undefined unless pagination may run", async () => {
  const gated = await capture({ onLoadMore: () => null, itemCount: 10, canPaginate: false });
  assert.equal(gated.onEndReached, undefined, "canPaginate false closes the mount gate");
  const hostless = await capture({ itemCount: 10 });
  assert.equal(hostless.onEndReached, undefined, "no host onLoadMore closes the mount gate");
  const open = await capture({ onLoadMore: () => null, itemCount: 10 });
  assert.equal(typeof open.onEndReached, "function", "the gate opens when pagination may run");
});

void test("the hook returns the shared threshold for the list's own signal", async () => {
  const fallback = await capture({ onLoadMore: () => null, itemCount: 10 });
  assert.equal(fallback.onEndReachedThreshold, 0.4, "the catalogs' established default");
  const custom = await capture({
    onLoadMore: () => null,
    itemCount: 10,
    endReachedThreshold: 0.25,
  });
  assert.equal(custom.onEndReachedThreshold, 0.25, "a configured threshold passes through");
});

void test("the initial-fire guard: no onLoadMore before any scroll or layout signal (#570)", async () => {
  let calls = 0;
  const pagination = await capture({
    onLoadMore: () => {
      calls += 1;
    },
    itemCount: 10,
  });
  pagination.onEndReached?.();
  assert.equal(calls, 0, "a mount-time fire is swallowed — it is not a request");
  pagination.onScrollSignal();
  pagination.onEndReached?.();
  assert.equal(calls, 1, "once a real scroll arms pagination, the handler fires");
});

void test("arming: a real scroll arms pagination; a no-movement scroll does not (#570)", async () => {
  let calls = 0;
  const scrolled = await capture({
    onLoadMore: () => {
      calls += 1;
    },
    itemCount: 10,
  });
  scrolled.onScroll(scrollEvent(10, 1000, 200));
  scrolled.onEndReached?.();
  assert.equal(calls, 1, "a non-zero scroll offset arms pagination");

  let stillCalls = 0;
  const still = await capture({
    onLoadMore: () => {
      stillCalls += 1;
    },
    itemCount: 10,
  });
  still.onScroll(scrollEvent(0, 200, 200));
  still.onEndReached?.();
  assert.equal(stillCalls, 0, "zero offset with content fitting the viewport never arms");
});

void test("the fetch guard: the mounted handler swallows requests during a fetch", async () => {
  let calls = 0;
  const pagination = await capture({
    onLoadMore: () => {
      calls += 1;
    },
    isFetchingNextPage: true,
    itemCount: 10,
  });
  assert.equal(
    typeof pagination.onEndReached,
    "function",
    "the handler stays mounted while a fetch is in flight",
  );
  pagination.onScrollSignal();
  pagination.onEndReached?.();
  assert.equal(calls, 0, "no duplicate in-flight requests while a fetch runs");
});

void test("a suppressed end signal is re-evaluated when layout arms pagination (#570e)", async () => {
  let calls = 0;
  const pagination = await capture({
    onLoadMore: () => {
      calls += 1;
    },
    itemCount: 10,
  });
  pagination.onEndReached?.();
  assert.equal(calls, 0, "the mount-time fire is swallowed first");
  // Content (130) exceeds the visible length (100) and the
  // laid-out end is within the threshold (30 <= 0.4 * 100):
  // the layout arming re-evaluates the suppressed signal
  // through the shared fire path.
  pagination.onContentSizeChange(300, 130);
  pagination.onLayout({ nativeEvent: { layout: { height: 100 } } });
  assert.equal(calls, 1, "the suppressed signal re-fires exactly once on layout arming");
});

void test("a suppressed signal is not replayed when the reader is no longer at the end (#570e)", async () => {
  let calls = 0;
  const pagination = await capture({
    onLoadMore: () => {
      calls += 1;
    },
    itemCount: 10,
  });
  pagination.onEndReached?.();
  // Content (400) exceeds the visible length (100), so layout
  // arms pagination — but the end is 300 past the visible
  // length, beyond the 0.4 threshold: no replay from the top
  // of a long list.
  pagination.onContentSizeChange(300, 400);
  pagination.onLayout({ nativeEvent: { layout: { height: 100 } } });
  assert.equal(calls, 0, "arming alone does not replay a signal whose end is out of threshold");
  pagination.onEndReached?.();
  assert.equal(calls, 1, "a fresh armed end-reached signal still fires normally");
});
