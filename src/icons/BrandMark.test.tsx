/** Per-module tests split from brandMark.test.tsx (#1103). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as brandMarkShared from "../../test/brandMarkShared.js";

void test("BrandMark carries the Eciperay Ecipe-ray geometry, traced from the approved concept (#861)", () => {
  const { brandMark } = brandMarkShared;
  assert.match(brandMark, /export type BrandMarkName = "eciperay" \| "memorize";/);
  assert.match(brandMark, /export function BrandMark\(/);
  assert.match(brandMark, /viewBox="0 0 256 256"/, "the logo's own 256 grid");
  assert.match(brandMark, /fill=\{ECIPERAY_MARK_PAPER\}/, "the warm-paper field");
  assert.match(brandMark, /fill=\{ECIPERAY_MARK_SUN\}/, "the terracotta sun and rays");
  assert.match(brandMark, /fill=\{ECIPERAY_MARK_CARD\}/, "the sage recipe card");
  // Distinctive fragments of the traced geometry itself: the
  // centre ray of the eleven-ray fan and the card's block E.
  assert.ok(
    brandMark.includes("M125.1 57.0 L125.1 36.0 L131.1 36.0 L131.1 57.0 Z"),
    "BrandMark is missing the traced ray fan",
  );
  assert.ok(
    brandMark.includes("M110.1 131.6 L160.4 131.6 L160.4 144.6 L124.9 144.6"),
    "BrandMark is missing the recipe card's E",
  );
  assert.ok(
    brandMark.includes("ECIPERAY_CARD_HOLE_CYS = [127.1, 146, 165, 184, 202.9]"),
    "BrandMark is missing the card's five binder holes",
  );
  assert.ok(!brandMark.includes("ECIPERAY_SPOON_PATH"), "the retired blue spoon mark is gone");
  assert.match(brandMark, /aria-hidden=\{true\}/, "the mark is decorative");
  assert.ok(!brandMark.includes("<img"), "the mark is DS artwork, never a host image");
});

void test("BrandMark carries the Memorize mark, ported from Stephen's concept-1 pick in Quiet Dawn (#861)", () => {
  const { brandMark } = brandMarkShared;
  assert.match(brandMark, /case "memorize":/, "the Memorize case renders");
  assert.match(brandMark, /MEMORIZE_MARK_BOOK = "#0f766e"/, "the deep teal book");
  assert.match(
    brandMark,
    /MEMORIZE_MARK_ACCENT = "#f59e0b"/,
    "the gold rays, flame, and bookmark — warning6, lightened per Stephen 2026-11-25",
  );
  assert.ok(
    !brandMark.includes("MEMORIZE_MARK_FIELD"),
    "no background field — the mark renders on transparency (Stephen, 2026-11-25)",
  );
  assert.match(
    brandMark,
    /MEMORIZE_PAGES_PATH/,
    "the two separate curved page strips are part of the port",
  );
  assert.match(brandMark, /fill=\{MEMORIZE_MARK_BOOK\}/, "the open book renders in deep teal");
  assert.match(brandMark, /fill=\{MEMORIZE_MARK_ACCENT\}/, "the rays and flame render in gold");
  assert.match(brandMark, /MEMORIZE_FLAME_PATH/, "the central flame is part of the port");
});
