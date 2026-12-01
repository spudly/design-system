/**
 * Contract test for RecipesPage's page-local MediaRow and
 * RatingStars compositions (spudly/design-system #119,
 * recipes-list tranche): the media list row and the star
 * control the recipes list renders. They were briefly library
 * components in this tranche; Stephen's tranche rule
 * (2026-10-29) — a tranche PR adds no library components —
 * moved them into the page, where they are composed from the
 * shared Card, Thumbnail, Text, and LinkOverlay components and
 * exported from nowhere. This test pins both halves of that:
 * the compositions' contracts below, and their absence from
 * the built internal components barrel.
 *
 * MediaRow owns the row's card geometry (elevated card, row/wrap/
 * center, 12px rhythm), its 64px media well (the shared row
 * Thumbnail or the placeholder), the text column's 60dp wrap
 * basis, and the stage-2 (#248) two-link choreography — web
 * anchors wrapping content, the native view frame plus childless
 * LinkOverlay — while the page supplies only domain content
 * (href, title, subtitle, image) and slots (subtitleAction,
 * accessory). It is never pressable and renders no button: the
 * row's action, when one exists, is the caller's subtitleAction.
 *
 * RatingStars owns the star language in both forms: the static
 * five-star display (fill by rounding, warning amber / gray)
 * and the pressable log-cook form (44dp target, single unfilled
 * star when unrated, press cancels the click default first — the
 * control typically sits inside the row's text link). Its
 * contract depth lives here and in
 * the recipesPageRowActions block in src/pages/eciperay/RecipesPage.test.ts.
 *
 * Source scan plus dist export checks, like the other contract
 * tests. The scans slice recipeRow.tsx (the shared row module
 * RecipesPage and HomePage compose since #657) at the compositions'
 * markers so page-level code cannot satisfy them. Comments are
 * stripped before scanning.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { loadInternalDist } from "../../../test/internalDist.js";

const here = dirname(fileURLToPath(import.meta.url));

function strip(source: string) {
  return source.replaceAll(/\/\*[\s\S]*?\*\//g, "").replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
}

const page = strip(
  readFileSync(join(here, "../../..", "src", "pages", "shared", "recipeRow.tsx"), "utf8") +
    readFileSync(join(here, "../../..", "src", "widgets", "data", "MediaRow.tsx"), "utf8") +
    readFileSync(join(here, "../../..", "src", "widgets", "data", "MediaRowTextContent.tsx"), "utf8") +
    readFileSync(join(here, "../../..", "src", "widgets", "form", "RatingStars.tsx"), "utf8"),
);
const mediaRow = page.slice(page.indexOf("const textBlockStyle"), page.indexOf("const STAR_STEPS"));
const ratingStars = page.slice(page.indexOf("const STAR_STEPS"));

void test("the page-local row and star control are not exported from the built internal components barrel", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  for (const name of ["MediaRow", "RatingStars"]) {
    assert.equal(
      dist[name],
      undefined,
      `${name} is a RecipesPage-local composition — it must not be exported from the internal components barrel`,
    );
  }
});

void test("MediaRow's card owns the row geometry; the text column keeps its 60dp wrap basis", () => {
  assert.match(
    mediaRow,
    /<Card variant="elevated" flexDirection="row" flexWrap="wrap" alignItems="center" gap="m">/,
  );
  assert.match(mediaRow, /flexBasis: 60/);
});

void test("the media is the shared row Thumbnail; the placeholder well is its geometry in gray2", () => {
  assert.match(mediaRow, /<Thumbnail src=\{imageUrl\} variant="row" \/>/);
  assert.match(mediaRow, /width="\$16"\s+height="\$16"/);
  assert.match(mediaRow, /backgroundColor=\{tokens\.colors\.gray\.gray2\}/);
});

void test("MediaRow takes content and slots only — no styling props, no domain fields", () => {
  for (const banned of ["spaceBefore", "spaceAfter", "className"]) {
    assert.ok(!mediaRow.includes(banned), `MediaRow must not mention ${banned}`);
  }
  assert.ok(!mediaRow.includes("recipe"), "MediaRow is domain-free — no recipe concepts");
  assert.match(mediaRow, /subtitleAction\?: ReactNode;/);
  assert.match(mediaRow, /accessory\?: ReactNode;/);
});

void test("the card and the accessory each sit in the under-row separation block (the row's own 12px)", () => {
  // Scoped to the MediaRow function: the loading dummy rows
  // (#278 tranche 4) mirror the same wrapper outside it.
  // #746: the under-row 12px is a Spacer closing each block
  // (the card's block and the accessory's block), not padding.
  const mediaRowFn = page.slice(
    page.indexOf("function MediaRow("),
    page.indexOf("const STAR_STEPS"),
  );
  assert.equal(mediaRowFn.split('<Spacer y="m" />').length - 1, 2);
});

void test("RatingStars' pressable target is ≥44dp and carries the button role", () => {
  assert.match(ratingStars, /minWidth=\{44\}\s+minHeight=\{44\}/);
  assert.match(ratingStars, /accessibilityRole: "button"/);
  assert.ok(
    !ratingStars.includes("react-native"),
    "the page-local star control renders through Tamagui only — it must not import react-native",
  );
});

void test("RatingStars' button form requires its accessible name in the type", () => {
  assert.match(
    ratingStars,
    /\(RatingStarsBase & \{ onPress: \(\) => void; accessibilityLabel: string \}\)/,
    "with onPress the label is required — the stars alone would announce as a rating",
  );
  assert.match(ratingStars, /if \(!props\.onPress\)/);
});

void test("RatingStars' button is keyboard-operable on web (the CardRow pattern)", () => {
  assert.match(ratingStars, /tabIndex=\{0\}/);
  assert.match(ratingStars, /onKeyDown=\{handleKeyDown\}/);
  assert.match(ratingStars, /event\.key === "Enter" \|\| event\.key === " "/);
  assert.match(
    ratingStars,
    /if \(!event\.repeat\) onPress\(\);/,
    "a held key must not re-fire the press on keydown repeats",
  );
});

// ---------------------------------------------------------------------------
// Warning-label behavior tests (#948): rendered-output checks
// on the SSR HTML — these do NOT read source files. A row with
// a `warningLabel` folds the label into the text link's
// accessible name (the badgeLabel treatment); a row without
// one keeps its accessible name exactly as before.
// ---------------------------------------------------------------------------

let behaviorRuntimePromise: Promise<Record<string, unknown>> | undefined;
function loadBehaviorRuntime(): Promise<Record<string, unknown>> {
  behaviorRuntimePromise ??= (async () => {
    const { makeRenderToHtml } = await import("../../../test/wholePageFlow.js");
    const reactModule = (await import("react")) as { default: unknown };
    const React = reactModule.default as { createElement: (...args: unknown[]) => unknown };
    const serverModule = (await import("react-dom/server")) as Record<string, unknown>;
    const { TamaguiProvider } = (await import("tamagui")) as Record<string, unknown>;
    const dist: Record<string, unknown> = await loadInternalDist();
    const mediaRowModule = (await import("../../../dist/widgets/data/MediaRow.js")) as Record<
      string,
      unknown
    >;
    const runtime: Record<string, unknown> = {
      React,
      renderToString: serverModule.renderToString,
      TamaguiProvider,
      ...dist,
      MediaRow: mediaRowModule.MediaRow,
    };
    runtime.renderToHtml = makeRenderToHtml(() => Promise.resolve(runtime));
    return runtime;
  })();
  return behaviorRuntimePromise;
}

void test("behavior: a row with warningLabel announces it in the text link's accessible name (#948)", async () => {
  const runtime = await loadBehaviorRuntime();
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const html = await renderToHtml(
    React.createElement(runtime.MediaRow, {
      href: "/recipes/1",
      title: "Warning Stew",
      subtitle: "4 servings · 40 min",
      warningLabel: "Has recipe warnings",
    }),
  );
  assert.ok(
    html.includes('aria-label="Warning Stew, 4 servings · 40 min, Has recipe warnings"'),
    "the text link's accessible name carries the warning label after the subtitle",
  );
});

void test("behavior: a row without warningLabel keeps its accessible name unchanged (#948)", async () => {
  const runtime = await loadBehaviorRuntime();
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const html = await renderToHtml(
    React.createElement(runtime.MediaRow, {
      href: "/recipes/1",
      title: "Warning Stew",
      subtitle: "4 servings · 40 min",
    }),
  );
  assert.ok(
    html.includes('aria-label="Warning Stew, 4 servings · 40 min"'),
    "the text link's accessible name is the title and subtitle only",
  );
  assert.ok(!html.includes("Has recipe warnings"), "no warning label renders");
});

void test("the bar's inlined remove pairing pairs the field with its end-aligned ghost Remove button at a 4px gap (#740)", () => {
  const bar = readFileSync(
    join(here, "../../..", "src", "views", "eciperay", "CatalogFiltersBar.tsx"),
    "utf8",
  );
  assert.match(bar, /<Col key=\{definition\.id\} gap="xs">/);
  assert.match(bar, /<Row right>/);
  assert.match(bar, /ghost\s+size="sm"/);
  assert.match(bar, /accessibilityLabel=\{`Remove \$\{definition\.label\} filter`\}/);
});
