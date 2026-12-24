/**
 * Contract test for RecipeOverviewPanel
 * (spudly/design-system#119), a recipe's overview header block —
 * hero image, metadata badge, title, status badge, description,
 * tag row — shared by the two recipe surfaces, which each
 * carried it inline before it moved here. Its invariants: the
 * hero renders only with an image (through Thumbnail's hero
 * frame), the status badge is the shared Badge fed a tone and
 * label the caller resolved from its own status vocabulary (the
 * panel owns no status map — status words are caller data, #119
 * dedupe), the stats compose the MetadataBadge with
 * conditional Prep and Cook parts. Since #974 the panel
 * renders no tag row (the page renders tags below the
 * instructions). Since #364 the title
 * also carries Text's `heading` treatment (level-1 heading
 * semantics on web); since #974 the blocks render in the visual
 * direction's order (hero, ONE meta pill, title, description)
 * and the title takes the heading variant's own serif display
 * treatment with no instance overrides.
 *
 * Converted from source scans to runtime checks in #981: the
 * panel is SSR-rendered with fixture data/voice and the
 * rendered HTML is asserted — block order, the composed meta
 * pill, the conditional blocks, the caller-resolved status
 * badge, the absent tag row, and the level-1 heading are all
 * observable in the output. Deleted: the Text source scan
 * pinning the heading-variant-to-level-1 mapping (that
 * mapping is Text's own contract, pinned by Text's tests),
 * the lineHeight scan and the fontWeight/gray instance-override
 * scans (styling internals are not runtime-observable in SSR
 * output), and the inline tag-tint scan (an implementation
 * detail; the absent tag row is pinned instead). The
 * second-level-1-heading check converts to counting level-1
 * heading surfaces in the guest RecipeDetailPage's rendered
 * output: Tamagui SSR renders Text's heading treatment as a
 * span with `role="heading"` and `aria-level="1"`, not an
 * `<h1>` element, so the count covers both forms (an `<h1>`
 * tag or a heading-role element at level 1).
 * The dist `.d.ts` read below is a built-artifact read, not
 * a source read, and stays.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";
import { readRepoFile } from "../../../test/sourceRead.js";
import { loadRecipeDetailPageRuntime as loadRuntime, recipeDetailGuestProps } from "../../../test/recipeDetailFixtures.js";
import { sentinelVoice, renderWithVoice } from "../../../test/ssrRuntime.js";
import * as recipePanelsVoice from "../../../test/recipePanelsVoiceShared.js";
import * as skeletonLoading from "../../../test/skeletonLoadingShared.js";


const fullProps: Record<string, unknown> = {
  imageUrl: "https://example.com/tuscan.jpg",
  title: "Tuscan Chicken",
  description: "Creamy garlic chicken with sun-dried tomatoes.",
  servingsLabel: "4",
  prepTimeLabel: "15m",
  cookTimeLabel: "30m",
  statusTone: "accent",
  statusLabel: "Family favorite",
  tags: [{ id: "tag-1", name: "Weeknight", color: "blue" }],
};

async function renderPanel(props: Record<string, unknown>): Promise<string> {
  const runtime = await loadRuntime();
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  return renderToHtml(React.createElement(runtime.RecipeOverviewPanel, props));
}

void test("RecipeOverviewPanel is exported from the built internal components barrel", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  assert.equal(
    typeof dist.RecipeOverviewPanel,
    "function",
    "RecipeOverviewPanel must be exported from the internal components barrel",
  );
});

void test("RecipeOverviewPanel's types are type-only exports from the built components barrel", () => {
  const types = readRepoFile("dist/views/eciperay/RecipeOverviewPanel.d.ts");
  assert.match(types, /RecipeOverviewPanelProps/);
});

void test("the blocks render in the visual direction's order: hero, meta pill, title, description (#974)", async () => {
  const html = await renderPanel(fullProps);
  const sequence = [
    "https://example.com/tuscan.jpg",
    "Servings 4 • Prep 15m • Cook 30m",
    "Tuscan Chicken",
    "Creamy garlic chicken with sun-dried tomatoes.",
  ];
  let lastAt = -1;
  for (const marker of sequence) {
    const at = html.indexOf(marker);
    assert.ok(
      at > lastAt,
      `overview blocks render in direction order: ${marker} after the previous`,
    );
    lastAt = at;
  }
});

void test("the meta pill composes the voice labels with the values, Prep and Cook only when present", async () => {
  const full = await renderPanel(fullProps);
  assert.ok(
    full.includes("Servings 4 • Prep 15m • Cook 30m"),
    "the stats render as one pill joining servings, prep, and cook parts",
  );
  const servingsOnly = await renderPanel({
    title: "Tuscan Chicken",
    servingsLabel: "4",
    tags: [],
  });
  assert.ok(servingsOnly.includes("Servings 4"), "the servings part always renders");
  assert.ok(!servingsOnly.includes("Prep"), "no Prep part renders without a prep time");
  assert.ok(!servingsOnly.includes("Cook"), "no Cook part renders without a cook time");
});

void test("optional content is omitted cleanly: no hero, description, or tag row without its data", async () => {
  const html = await renderPanel({ title: "Tuscan Chicken", servingsLabel: "4", tags: [] });
  assert.ok(!html.includes("tuscan.jpg"), "no hero renders without an imageUrl");
  assert.ok(
    !html.includes("Creamy garlic chicken"),
    "no description renders when none is supplied",
  );
  assert.ok(!html.includes("Weeknight"), "no tag row renders with no tags");
  const loaded = await renderPanel(fullProps);
  assert.ok(
    !loaded.includes("Weeknight"),
    "no tag row renders even with tags supplied (#974 — the page renders tags below the instructions)",
  );
});

// A level-1 heading surface in the rendered output is either an
// `<h1>` element or an element carrying the heading role at
// level 1. Tamagui SSR renders Text's heading treatment the
// second way (`role="heading" aria-level="1"` on a span), so
// counting only `<h1>` tags would miss the real semantics.
function countLevel1Headings(html: string): number {
  const h1Tags = html.split("<h1").length - 1;
  const ariaLevel1 = html.split('role="heading" aria-level="1"').length - 1;
  return h1Tags + ariaLevel1;
}

void test("the title carries level-1 heading semantics (#364, #974)", async () => {
  const html = await renderPanel(fullProps);
  assert.ok(
    /role="heading" aria-level="1"[^>]*>Tuscan Chicken</.test(html),
    "the title renders as a level-1 heading on web (heading role at level 1)",
  );
  assert.equal(countLevel1Headings(html), 1, "the panel renders exactly one level-1 heading");
});

void test("no recipe surface gains a second level-1 heading from the panel (#364)", async () => {
  const runtime = await loadRuntime();
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const html = await renderToHtml(
    React.createElement(runtime.RecipeDetailPage, recipeDetailGuestProps()),
  );
  assert.equal(
    countLevel1Headings(html),
    1,
    "the guest form's sole level-1 heading is the panel's title",
  );
  assert.ok(
    /role="heading" aria-level="1"[^>]*>Tuscan Chicken</.test(html),
    "the guest form's level-1 heading is the panel's title",
  );
  assert.ok(html.includes("Tuscan Chicken"), "the guest overview renders through the panel");
});

void test("the status badge renders the caller-resolved tone and label, only with a label", async () => {
  const withStatus = await renderPanel(fullProps);
  assert.ok(withStatus.includes("Family favorite"), "the caller's status label renders");
  const withoutStatus = await renderPanel({
    title: "Tuscan Chicken",
    servingsLabel: "4",
    tags: [],
  });
  assert.ok(
    !withoutStatus.includes("Family favorite"),
    "no badge renders when the caller supplies no status label (#735)",
  );
});

void test("RecipeOverviewPanel renders its stat labels from the voice object", async () => {
  const { loadRuntime } = recipePanelsVoice;
  const { h, RecipeOverviewPanel, fixtureVoice } = await loadRuntime();
  const sentinels = {
    servingsLabel: "SENT servings label",
    prepLabel: "SENT prep label",
    cookLabel: "SENT cook label",
  };
  const voice = sentinelVoice(fixtureVoice, "recipeOverviewPanel", sentinels);
  const html = await renderWithVoice(
    h(RecipeOverviewPanel, {
      title: "Caller recipe title",
      servingsLabel: "4",
      prepTimeLabel: "10 min",
      cookTimeLabel: "20 min",
      tags: [],
    }),
    voice,
  );
  for (const slot of ["servingsLabel", "prepLabel", "cookLabel"] as const) {
    assert.ok(html.includes(sentinels[slot]), `slot ${slot} renders from the voice object`);
  }
});

void test("T2 SSR: loading RecipeOverviewPanel mirrors its blocks; no real content", async () => {
  const { loadRuntime, renderToHtml, hiddenBones } = skeletonLoading;
  const { RecipeOverviewPanel } = await loadRuntime();
  const overviewProps = {
    imageUrl: "https://example.com/hero.jpg",
    title: "Secret Recipe Title",
    description: "A secret description.",
    statusTone: "success",
    statusLabel: "Perfected",
    servingsLabel: "4",
    prepTimeLabel: "15m",
    cookTimeLabel: "30m",
  };
  const loading = await renderToHtml(<RecipeOverviewPanel {...overviewProps} loading={true} />);
  assert.equal(
    hiddenBones(loading),
    6,
    "hero + title + badge + 2 description + 1 metadata pill (no tag row since #974)",
  );
  assert.ok(!loading.includes("Secret Recipe Title"), "a loading overview shows no title");
  assert.match(loading, /aria-busy/, "a loading overview marks its region busy");
  const idle = await renderToHtml(<RecipeOverviewPanel {...overviewProps} />);
  assert.equal(hiddenBones(idle), 0, "a non-loading overview renders no bones");
  assert.ok(idle.includes("Secret Recipe Title"), "a non-loading overview renders its title");
});
