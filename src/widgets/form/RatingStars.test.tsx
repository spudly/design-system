/**
 * Tests for RatingStars (#1032 tranche 8): the five-star
 * display rating — glyphs fill by rounding to the nearest
 * whole star (clamped to 1–5 for any positive rating), an
 * unrated value renders five empty glyphs or, with
 * collapseWhenUnrated, a single gray star; the press form
 * requires an accessible name, renders as a 44px button, and
 * cancels the press event's default before firing. Internal
 * module (not a barrel export), loaded directly from dist;
 * fill colors are pinned in source where SSR text cannot
 * observe them.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";
import {
  createDistModuleLoader,
  renderToHtml,
  type WidgetComponent,
} from "../../../test/contentFormWidgetsSsr.js";

const code = readCode("src/widgets/form/RatingStars.tsx");

const loadRatingStars = createDistModuleLoader<{ RatingStars: WidgetComponent }>(
  "widgets/form/RatingStars",
  (mod) => ({ RatingStars: mod.RatingStars as WidgetComponent }),
);

function starCount(html: string): number {
  return html.split("★").length - 1;
}

void test("RatingStars ships in its built internal module", async () => {
  const { RatingStars } = await loadRatingStars();
  assert.equal(typeof RatingStars, "function");
});

void test("fills round to the nearest whole star and clamp into 1–5 (source)", () => {
  assert.match(
    code,
    /Math\.min\(5, Math\.max\(1, Math\.round\(rating\)\)\)/,
    "a positive rating fills the rounded count, clamped to the row",
  );
  assert.match(code, /const STAR_STEPS = \[1, 2, 3, 4, 5\] as const;/, "the row is exactly five steps");
  assert.match(
    code,
    /star <= filled \? tokens\.colors\.warning\.warning6 : tokens\.colors\.gray\.gray4/,
    "filled glyphs take the warning amber, unfilled the gray",
  );
  assert.match(
    code,
    /sm: tokens\.typography\.fontSize\.sm,\s+md: tokens\.typography\.fontSize\.lg,\s+lg: tokens\.typography\.fontSize\["3xl"\],/,
    "the size steps map to their font sizes",
  );
  assert.match(
    code,
    /stroke=\{tokens\.colors\.gray\.gray10\}[\s\S]*?strokeWidth=\{1\.5\}/,
    "the outlined glyph draws a real dark stroke, not a shadow",
  );
});

void describe("RatingStars SSR (display form)", () => {
  void test("a rated value renders five glyphs", async () => {
    const { RatingStars } = await loadRatingStars();
    const html = await renderToHtml(<RatingStars rating={3} />);
    assert.equal(starCount(html), 5, "the row always renders five glyphs");
  });

  void test("an unrated value renders five empty glyphs by default", async () => {
    const { RatingStars } = await loadRatingStars();
    for (const rating of [null, undefined, 0]) {
      const html = await renderToHtml(<RatingStars rating={rating} />);
      assert.equal(starCount(html), 5, `rating ${String(rating)} keeps the five-glyph row`);
    }
  });

  void test("collapseWhenUnrated renders a single glyph only while unrated", async () => {
    const { RatingStars } = await loadRatingStars();
    const collapsed = await renderToHtml(<RatingStars rating={null} collapseWhenUnrated={true} />);
    assert.equal(starCount(collapsed), 1, "the unrated form collapses to one star");
    const rated = await renderToHtml(<RatingStars rating={4} collapseWhenUnrated={true} />);
    assert.equal(starCount(rated), 5, "a rated value keeps the full row");
  });
});

void describe("RatingStars SSR (press form)", () => {
  void test("a rated press form renders its stars under the required accessible name", async () => {
    const { RatingStars } = await loadRatingStars();
    const html = await renderToHtml(
      <RatingStars rating={2} accessibilityLabel="Log a cook for this recipe" onPress={() => undefined} />,
    );
    assert.equal(starCount(html), 5, "the rated press form renders the row");
    assert.ok(
      html.includes('aria-label="Log a cook for this recipe"'),
      "the action's name reaches the button",
    );
    assert.match(html, /role="button"/, "the press form is a button on web");
  });

  void test("an unrated press form renders the single empty star", async () => {
    const { RatingStars } = await loadRatingStars();
    const html = await renderToHtml(
      <RatingStars rating={null} accessibilityLabel="Log a cook" onPress={() => undefined} />,
    );
    assert.equal(starCount(html), 1, "the unrated press form is one glyph, no text");
  });

  void test("the press form cancels the default and guards held keys (source)", () => {
    assert.match(
      code,
      /const handlePress = \(event: \{ preventDefault: \(\) => void \}\) => \{\s+event\.preventDefault\(\);\s+onPress\(\);/,
      "the press cancels the wrapping anchor's default before firing",
    );
    assert.match(code, /if \(!event\.repeat\) onPress\(\);/, "held Enter/Space activates once");
    assert.match(code, /minWidth=\{44\}[\s\S]*?minHeight=\{44\}/, "the press target is at least 44px");
  });
});
