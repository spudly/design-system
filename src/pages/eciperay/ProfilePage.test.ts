/**
 * Contract tests for #987: ProfilePage had a `loading`
 * prop but no load-error state, so the eciperay host
 * composed its profile load-error state itself (error
 * text + retry button in a Tamagui YStack —
 * eciperay#812's `no-page-styling` burn-down).
 *
 * The settled fix (the RecipesPage / VerseSearchPage
 * `errorMessage` convention, with the Alert action
 * pattern those pages use for retry):
 * 1. `errorMessage?: string | null` selects the state —
 *    a non-empty message renders the error state;
 *    null/absent renders none.
 * 2. `onRetry?: () => void` is the retry intent; when
 *    supplied, the error Alert carries a "Retry" action
 *    reporting it. The host passes only the message and
 *    this callback — no error UI crosses the boundary.
 * 3. The error renders as the established page-level
 *    error pattern: an error `Alert` (whose error
 *    severity carries the alert role).
 * 4. The Alert renders in place of every section view —
 *    a failed load has no section data — while the
 *    static chrome (title, Legal, Sign Out) renders as
 *    usual, as in the `loading` state (#874).
 *
 * Converted from source scans to runtime checks in #981:
 * the page is called directly and the element tree it
 * returns is inspected, and the error state is SSR-rendered
 * — the Alert's severity/message/actions, the sections'
 * suppression, and the surviving static chrome ARE the
 * rendered contract, observable without reading source.
 * Deleted: the prop-type source pins (types are enforced
 * by the TypeScript build, not a test) and the LoadError
 * story source scan (story coverage is not
 * runtime-observable). The dist `.d.ts` read below is a
 * built-artifact read, not a source read, and stays.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readRepoFile } from "../../../test/sourceRead.js";
import { loadPageRuntime } from "../../../test/pageRuntime.js";
import { findBehaviorElements } from "../../../test/elementTree.js";

function loadRuntime(): Promise<Record<string, unknown>> {
  return loadPageRuntime(async () => {
    const page = (await import("../../../dist/pages/eciperay/ProfilePage.js")) as Record<
      string,
      unknown
    >;
    const subscriptionView =
      (await import("../../../dist/views/eciperay/SubscriptionView.js")) as Record<string, unknown>;
    const hiddenRecipesView =
      (await import("../../../dist/views/eciperay/HiddenRecipesView.js")) as Record<string, unknown>;
    return {
      ProfilePage: page.ProfilePage,
      SubscriptionView: subscriptionView.SubscriptionView,
      HiddenRecipesView: hiddenRecipesView.HiddenRecipesView,
    };
  });
}

type ProfilePageFn = (props: Record<string, unknown>) => unknown;

const failureMessage = "Couldn't load your profile. Please try again.";

void test("ProfilePage is exported from its built per-component page module (#987)", async () => {
  const runtime = await loadRuntime();
  assert.equal(typeof runtime.ProfilePage, "function");
  const types = readRepoFile("dist/pages/eciperay/ProfilePage.d.ts");
  assert.match(types, /ProfilePage/);
});

void test("the error state renders an error Alert carrying the message and a Retry action reporting onRetry (#987)", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.ProfilePage as ProfilePageFn;
  let retries = 0;
  const onRetry = () => {
    retries += 1;
  };
  const tree = Page({
    onSignOut: () => {
      /* noop */
    },
    errorMessage: failureMessage,
    onRetry,
  });
  const alert = findBehaviorElements(tree).find((element) => element.type === runtime.Alert);
  assert.ok(alert, "the error state renders the shared Alert");
  assert.equal(alert.props.severity, "error", "the Alert carries the error severity");
  assert.equal(alert.props.message, failureMessage, "the Alert carries the host's message");
  const actions = alert.props.actions as { label: string; onPress: () => void }[];
  assert.equal(actions.length, 1, "the Alert carries exactly the Retry action");
  assert.equal(actions[0].label, "Retry");
  assert.equal(actions[0].onPress, onRetry, "the Retry action reports the host's onRetry intent");
  actions[0].onPress();
  assert.equal(retries, 1, "pressing Retry fires onRetry");
});

void test("without onRetry the error Alert carries no action; with no message no Alert renders (#987)", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.ProfilePage as ProfilePageFn;
  const base = {
    onSignOut: () => {
      /* noop */
    },
  };
  const noRetry = Page({ ...base, errorMessage: failureMessage });
  const alert = findBehaviorElements(noRetry).find((element) => element.type === runtime.Alert);
  assert.ok(alert, "the error Alert still renders without a retry intent");
  assert.equal(alert.props.actions, undefined, "no Retry action renders without onRetry");
  for (const props of [{ ...base }, { ...base, errorMessage: null }]) {
    const tree = Page(props);
    assert.ok(
      !findBehaviorElements(tree).some((element) => element.type === runtime.Alert),
      "null/absent errorMessage renders no error state",
    );
  }
});

void test("the error state replaces the sections but keeps the static chrome (#987)", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.ProfilePage as ProfilePageFn;
  const base = {
    onSignOut: () => {
      /* noop */
    },
    subscription: {},
    legalLinks: [{ label: "Privacy Policy", href: "/privacy" }],
  };
  const errorTree = Page({ ...base, errorMessage: failureMessage });
  const errorElements = findBehaviorElements(errorTree);
  assert.ok(
    !errorElements.some((element) => element.type === runtime.SubscriptionView),
    "a failed load renders no section views — it has no section data",
  );
  const loadedTree = Page(base);
  assert.ok(
    findBehaviorElements(loadedTree).some((element) => element.type === runtime.SubscriptionView),
    "the same section data renders when there is no load error",
  );
  const renderedText = new Set(
    errorElements
      .map((element) => element.props.children)
      .filter((child): child is string => typeof child === "string"),
  );
  assert.ok(renderedText.has("Profile"), "the title (static chrome) still renders");
  assert.ok(renderedText.has("Sign Out"), "Sign Out (static chrome) still renders");
  assert.ok(
    errorElements.some((element) => element.props.href === "/privacy"),
    "the Legal links (static chrome) still render",
  );
});

void test("the hiddenRecipes prop renders the HiddenRecipesView section, suppressed in the error state (#1108)", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.ProfilePage as ProfilePageFn;
  const base = {
    onSignOut: () => {
      /* noop */
    },
    hiddenRecipes: {
      entries: [{ recipeId: "recipe-1", title: "Spicy Tuna Casserole" }],
      onUnhide: () => {
        /* noop */
      },
    },
  };
  const loaded = findBehaviorElements(Page(base));
  const section = loaded.find((element) => element.type === runtime.HiddenRecipesView);
  assert.ok(section, "the hiddenRecipes data prop renders the HiddenRecipesView section");
  assert.deepEqual(
    (section.props.entries as { recipeId: string }[]).map((entry) => entry.recipeId),
    ["recipe-1"],
    "the section receives the host's hidden entries",
  );
  const errorTree = Page({ ...base, errorMessage: failureMessage });
  assert.ok(
    !findBehaviorElements(errorTree).some((element) => element.type === runtime.HiddenRecipesView),
    "a failed load renders no hidden-recipes section",
  );
  const noProp = Page({
    onSignOut: () => {
      /* noop */
    },
  });
  assert.ok(
    !findBehaviorElements(noProp).some((element) => element.type === runtime.HiddenRecipesView),
    "no hiddenRecipes prop renders no section",
  );
});

void test("the SSR error state carries the alert role, the message, Retry, and the chrome (#987)", async () => {
  const runtime = await loadRuntime();
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const html = await renderToHtml(
    React.createElement(runtime.ProfilePage, {
      onSignOut: () => {
        /* noop */
      },
      errorMessage: failureMessage,
      onRetry: () => {
        /* noop */
      },
    }),
  );
  assert.ok(html.includes('role="alert"'), "the error severity carries the alert role");
  // React's SSR HTML-escapes the apostrophe in the host's message
  // (`Couldn't` renders as `Couldn&#x27;t`); the escaped form is
  // the message text as it actually renders in the output.
  assert.ok(
    html.includes(failureMessage.replaceAll("'", "&#x27;")),
    "the host's failure message renders",
  );
  assert.ok(html.includes("Retry"), "the Retry action renders");
  assert.ok(html.includes("Profile"), "the title renders in the error state");
  assert.ok(html.includes("Sign Out"), "Sign Out renders in the error state");
});
