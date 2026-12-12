/**
 * Tests for UnifiedLandingPageExamplesCarousel (#1032
 * tranche 9): the showcase example carousel — the first
 * example is the initially shown slide (label, prompt, and
 * its result when it has one), later slides stay unrendered
 * until navigated to, the position line and the dot/prev/
 * next navigation render only for multi-example carousels,
 * and an empty list renders nothing. Rotation, swipe, and
 * pause-on-interaction run in effects and handlers the
 * server renderer cannot drive, so those are pinned in
 * source; the slide state they move is pinned here at its
 * initial position.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";
import {
  createDistModuleLoader,
  renderToHtml,
  type WidgetComponent as TestComponent,
} from "../../../test/contentFormWidgetsSsr.js";

import type { UnifiedLandingPageFeatureExample } from "./UnifiedLandingPageTypes.js";

const code = readCode("src/pages/eciperay/UnifiedLandingPageExamplesCarousel.tsx");

const loadCarousel = createDistModuleLoader(
  "pages/eciperay/UnifiedLandingPageExamplesCarousel",
  (mod) => ({
    UnifiedLandingPageExamplesCarousel: mod.UnifiedLandingPageExamplesCarousel as TestComponent,
  }),
);

const threeExamples: UnifiedLandingPageFeatureExample[] = [
  { label: "Alpha Label Sentinel", prompt: "Alpha Prompt Sentinel", result: "Alpha Result Sentinel" },
  { label: "Beta Label Sentinel", prompt: "Beta Prompt Sentinel", result: "Beta Result Sentinel" },
  { label: "Gamma Label Sentinel", prompt: "Gamma Prompt Sentinel" },
];

void test("UnifiedLandingPageExamplesCarousel is exported from its built module", async () => {
  const { UnifiedLandingPageExamplesCarousel } = await loadCarousel();
  assert.equal(
    typeof UnifiedLandingPageExamplesCarousel,
    "function",
    "the examples carousel must be exported",
  );
});

void test("rotation, swipe, and pause behavior live in the module (source)", () => {
  assert.match(code, /const AUTO_ADVANCE_MS = 6000;/, "rotation advances on the six-second interval");
  assert.match(code, /const SWIPE_THRESHOLD_PX = 40;/, "a drag past forty pixels turns the slide");
  assert.match(
    code,
    /if \(count < 2 \|\| interacting \|\| reducedMotion\) return;/,
    "rotation never runs for one slide, while interacting, or under reduced motion",
  );
  assert.match(
    code,
    /setIndex\(\(current\) => \(current \+ 1\) % count\)/,
    "rotation wraps around the slide count",
  );
  assert.match(
    code,
    /const goTo = \(next: number\) => \{\s*setIndex\(\(\(next % count\) \+ count\) % count\);/,
    "manual navigation wraps in both directions",
  );
  assert.match(code, /useState\(0\)/, "the carousel starts on the first slide");
});

void describe("UnifiedLandingPageExamplesCarousel SSR", () => {
  void test("the first slide shows with its result; later slides do not render", async () => {
    const { UnifiedLandingPageExamplesCarousel } = await loadCarousel();
    const html = await renderToHtml(
      <UnifiedLandingPageExamplesCarousel label="Carousel Sentinel" examples={threeExamples} />,
    );
    assert.ok(html.includes("Alpha Label Sentinel"), "the active slide's label renders");
    assert.ok(html.includes("Alpha Prompt Sentinel"), "the active slide's prompt renders");
    assert.ok(html.includes("Alpha Result Sentinel"), "the active slide's result renders");
    assert.ok(!html.includes("Beta Prompt Sentinel"), "the second slide waits for navigation");
    assert.ok(!html.includes("Gamma Prompt Sentinel"), "the third slide waits for navigation");
    assert.ok(html.includes("Example 1 of 3"), "the position line names the first of three");
  });

  void test("multi-slide navigation renders: prev/next named for the carousel, one dot per slide", async () => {
    const { UnifiedLandingPageExamplesCarousel } = await loadCarousel();
    const html = await renderToHtml(
      <UnifiedLandingPageExamplesCarousel label="Carousel Sentinel" examples={threeExamples} />,
    );
    assert.ok(
      html.includes('aria-label="Previous example: Carousel Sentinel"'),
      "the previous control is named for the carousel",
    );
    assert.ok(
      html.includes('aria-label="Next example: Carousel Sentinel"'),
      "the next control is named for the carousel",
    );
    for (const [index, label] of [
      [1, "Alpha Label Sentinel"],
      [2, "Beta Label Sentinel"],
      [3, "Gamma Label Sentinel"],
    ] as const) {
      assert.ok(
        html.includes(`aria-label="Show example ${index} of 3: ${label}"`),
        `dot ${index} names its slide`,
      );
    }
    assert.ok(
      html.includes('aria-label="Carousel Sentinel"'),
      "the carousel region carries the carousel's accessible name",
    );
  });

  void test("a single example renders its slide with no navigation and no position line beyond its own", async () => {
    const { UnifiedLandingPageExamplesCarousel } = await loadCarousel();
    const html = await renderToHtml(
      <UnifiedLandingPageExamplesCarousel
        label="Carousel Sentinel"
        examples={[threeExamples[0]]}
      />,
    );
    assert.ok(html.includes("Alpha Prompt Sentinel"), "the only slide renders");
    assert.ok(html.includes("Example 1 of 1"), "the position line still reports the slide");
    assert.ok(!html.includes("Previous example"), "no previous control for one slide");
    assert.ok(!html.includes("Next example"), "no next control for one slide");
    assert.ok(!html.includes("Show example"), "no dots for one slide");
  });

  void test("a slide without a result renders its prompt alone; an empty list renders nothing", async () => {
    const { UnifiedLandingPageExamplesCarousel } = await loadCarousel();
    const resultless = await renderToHtml(
      <UnifiedLandingPageExamplesCarousel
        label="Carousel Sentinel"
        examples={[{ label: "Solo Label Sentinel", prompt: "Solo Prompt Sentinel" }]}
      />,
    );
    assert.ok(resultless.includes("Solo Prompt Sentinel"), "the prompt renders");
    assert.ok(!resultless.includes("Result Sentinel"), "no result line is invented");
    const empty = await renderToHtml(
      <UnifiedLandingPageExamplesCarousel label="Carousel Sentinel" examples={[]} />,
    );
    assert.ok(!empty.includes("Example 1 of"), "an empty carousel renders no position line");
    assert.ok(!empty.includes("Carousel Sentinel"), "an empty carousel renders nothing at all");
  });
});
