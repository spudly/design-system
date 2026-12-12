/**
 * Contract test for on-device Storybook story-link routing
 * (spudly/design-system#300).
 *
 * The problem: stories pass web-style app hrefs ("/recipes/...",
 * "/meal-plans/...") to the DS href-form components — as literals,
 * as view-model props, and through href factories like
 * createHref. On web those are ordinary root-relative anchors.
 * On native, Tamagui's Anchor forwards the href verbatim to React
 * Native's Linking.openURL (verified in the compiled
 * tamagui/dist Anchor.native.js: a property access on the Linking
 * object at press time), and a scheme-less URL has no handler —
 * openURL rejects ("Unable to open URL") and the press does
 * nothing. The component contract is correct (real native apps
 * pass scheme-bearing URLs), and the convention is suite-wide, so
 * the fix is a single seam in the native Storybook HOST, not
 * per-story edits:
 *
 * - apps/storybook-native/storyLinks.ts (pure, import-free) resolves a
 *   pressed href: scheme-bearing URLs unchanged; scheme-less app
 *   paths rewritten to the host's browse URL with the original
 *   path attached (<browse>?path=<original>). The browse URL is
 *   the host's parameter, built by expo-linking's createURL:
 *   spudlyds://browse in a native build, exp://<host>/--/browse
 *   in Expo Go — which registers no custom scheme, so a fixed
 *   spudlyds: URL would dead-end there exactly like the original
 *   href.
 * - App.tsx wraps RN's Linking.openURL with it at module scope,
 *   recognizes browse in both delivered shapes (hostname in a
 *   native build, path in Expo Go), and logs a routed press as
 *   `DS LINK <path>` when the browse URL comes back into the host.
 *
 * Converted from source scans to runtime checks in #981: the
 * resolver and the wrapper are EXECUTED against the real module
 * (loaded through jiti — its import-freedom is what makes that
 * possible in plain node, with no react-native runtime present,
 * so the behavioral tests below are also the import-freedom
 * pin: a storyLinks.ts that imported react-native could not
 * load here), and the premise — fixtures still pass
 * root-relative hrefs — is asserted on the built fixtures
 * modules' data.
 *
 * Deleted in the conversion (not runtime-observable):
 * - The storyLinks.ts source pins (export shapes, the
 *   browse-URL parameter form, the `path=` encoding): the
 *   same contract is asserted by executing the functions —
 *   a changed encoding or a hardcoded scheme fails the
 *   behavioral tests directly.
 * - The App.tsx wiring pins (the Linking wrap, the browse
 *   recognition, the DS LINK logging): App.tsx is the native
 *   Storybook host app, not part of the built package; its
 *   wiring is not observable from the package's built output
 *   and is exercised on device.
 * - The web-isolation scan (apps/storybook-web/.storybook config never
 *   references the module): web Storybook config is host
 *   configuration, not package behavior.
 * - The story-source premise scan (enumerating story files
 *   for root-relative hrefs): story coverage is not
 *   runtime-observable; the fixture-data half of the premise
 *   is pinned below against the built fixtures.
 */
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { createJiti } from "jiti";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Behavioral checks execute the real module through jiti — its
// import-freedom is what makes that possible in plain node,
// with no react-native runtime present.
type OpenURL = (url: string) => Promise<void>;
type StoryLinksModule = {
  resolveStoryLink: (url: string, browseUrl: string) => string;
  createStoryLinkOpenURL: (openURL: OpenURL, browseUrl: string) => OpenURL;
};
let modulePromise: Promise<StoryLinksModule> | undefined;
function loadStoryLinks(): Promise<StoryLinksModule> {
  modulePromise ??= createJiti(import.meta.url).import<StoryLinksModule>(
    join(root, "apps/storybook-native/storyLinks.ts"),
  );
  return modulePromise;
}

void test("premise: the built fixtures still pass root-relative hrefs (#300)", async () => {
  const fixtures: Record<string, unknown> = {};
  for (const file of readdirSync(join(root, "dist", "pages", "shared", "fixtures"))) {
    if (!file.endsWith(".js")) continue;
    Object.assign(
      fixtures,
      (await import(`../dist/pages/shared/fixtures/${file}`)) as Record<string, unknown>,
    );
  }
  const hrefs: string[] = [];
  const walk = (node: unknown): void => {
    if (node === null || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (const child of node) walk(child);
      return;
    }
    for (const [key, value] of Object.entries(node)) {
      if (key === "href" && typeof value === "string") hrefs.push(value);
      else walk(value);
    }
  };
  walk(fixtures);
  assert.ok(
    hrefs.some((href) => href.startsWith("/")),
    `expected the root-relative convention in the fixture data, found: ${hrefs.join(", ")}`,
  );
});

// The two browse-URL shapes expo-linking's createURL("browse")
// produces for this host: the registered scheme in a native
// build, and the exp://…/--/ form in Expo Go (which registers no
// custom scheme, so a spudlyds: URL would have no handler there).
const NATIVE_BROWSE = "spudlyds://browse";
const EXPO_GO_BROWSE = "exp://192.168.1.10:8081/--/browse";

void test("resolveStoryLink routes app-style paths to the browse URL (#300)", async () => {
  const { resolveStoryLink } = await loadStoryLinks();
  assert.equal(
    resolveStoryLink("/recipes/tuscan-chicken", NATIVE_BROWSE),
    "spudlyds://browse?path=%2Frecipes%2Ftuscan-chicken",
  );
  assert.equal(
    resolveStoryLink("/meal-plans/new", NATIVE_BROWSE),
    "spudlyds://browse?path=%2Fmeal-plans%2Fnew",
  );
  assert.equal(
    resolveStoryLink("recipes/relative", NATIVE_BROWSE),
    "spudlyds://browse?path=recipes%2Frelative",
  );
  assert.equal(resolveStoryLink("", NATIVE_BROWSE), "spudlyds://browse?path=");
  assert.equal(
    resolveStoryLink("#ingredients", NATIVE_BROWSE),
    "spudlyds://browse?path=%23ingredients",
  );
  // The whole original path survives round-trip as one parameter.
  assert.equal(
    resolveStoryLink("/recipes/a b?x=1&y=2", NATIVE_BROWSE),
    "spudlyds://browse?path=%2Frecipes%2Fa%20b%3Fx%3D1%26y%3D2",
  );
  // The Expo Go browse form takes the same parameter.
  assert.equal(
    resolveStoryLink("/recipes/tuscan-chicken", EXPO_GO_BROWSE),
    "exp://192.168.1.10:8081/--/browse?path=%2Frecipes%2Ftuscan-chicken",
  );
});

void test("resolveStoryLink passes scheme-bearing URLs through untouched (#300)", async () => {
  const { resolveStoryLink } = await loadStoryLinks();
  for (const url of [
    "https://example.com/recipes/mushroom-stroganoff",
    "mailto:legal@example.com",
    "tel:+17705550100",
    "spudlyds://browse",
    "spudlyds://capture/pages-eciperay-recipespage--default?theme=light_warmHarvest",
  ]) {
    assert.equal(resolveStoryLink(url, NATIVE_BROWSE), url, url);
    assert.equal(resolveStoryLink(url, EXPO_GO_BROWSE), url, url);
  }
});

void test("createStoryLinkOpenURL: pass-through keeps the original promise exactly (#300)", async () => {
  const { createStoryLinkOpenURL } = await loadStoryLinks();
  const seen: string[] = [];
  const sentinel = Promise.resolve();
  const wrapped = createStoryLinkOpenURL((url: string) => {
    seen.push(url);
    return sentinel;
  }, NATIVE_BROWSE);
  assert.equal(wrapped("https://example.com/x"), sentinel);
  assert.deepEqual(seen, ["https://example.com/x"]);

  const failing = createStoryLinkOpenURL(
    () => Promise.reject(new Error("no handler")),
    NATIVE_BROWSE,
  );
  await assert.rejects(failing("mailto:legal@example.com"), /no handler/);
});

void test("createStoryLinkOpenURL: app paths open rewritten; a refusal is absorbed (#300)", async () => {
  const { createStoryLinkOpenURL } = await loadStoryLinks();
  const seen: string[] = [];
  const wrapped = createStoryLinkOpenURL((url: string) => {
    seen.push(url);
    return Promise.resolve();
  }, NATIVE_BROWSE);
  await wrapped("/recipes/tuscan-chicken");
  assert.deepEqual(seen, ["spudlyds://browse?path=%2Frecipes%2Ftuscan-chicken"]);

  const refusing = createStoryLinkOpenURL(
    () => Promise.reject(new Error("cannot open")),
    NATIVE_BROWSE,
  );
  const logs: string[] = [];
  // The absorb path reports through console.log; capture it to
  // prove the refusal was logged rather than thrown.
  // eslint-disable-next-line no-console, no-undef -- capturing the module's log output is the assertion
  const originalLog = console.log;
  // eslint-disable-next-line no-console, no-undef -- see above
  console.log = (...args) => logs.push(args.join(" "));
  try {
    await refusing("/meal-plans/new");
  } finally {
    // eslint-disable-next-line no-console, no-undef -- see above
    console.log = originalLog;
  }
  assert.deepEqual(logs, ["DS LINK unresolved /meal-plans/new"]);
});
