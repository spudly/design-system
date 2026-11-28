/**
 * Contract test for BackLink (spudly/design-system#95).
 *
 * Stephen, reviewing the PR #91 Android VR baselines, found the
 * back link's arrow sitting at the bottom of the text line instead
 * of vertically centered against the label. Pages rendered the
 * affordance inline as a ghost Button carrying the "←" text glyph,
 * whose ink is not centered inside its own em box — on Android the
 * fallback font shifts it further, so it rode at the line's bottom.
 * It is the same glyph bug class as the SearchField search icon
 * (#45): no font size centers asymmetric ink, and an explicit
 * lineHeight is the banned eciperay#162 mechanism.
 *
 * The contract now:
 * 1. The arrow is an SVG icon, not a glyph: BackLink renders
 *    BackIcon — the official Feather arrow-left element data
 *    through the icons module (#462) — at a fixed 20px size, defines
 *    no local hand-drawn arrow shapes, and the "←" character
 *    appears nowhere in the component's rendered code.
 * 2. The row centers by construction: an XStack with
 *    `alignItems: "center"` lays the arrow box and the label side
 *    by side, so flex centering — not font metrics — decides where
 *    the arrow sits.
 * 3. The label defaults to "Back" (the apps' back-link copy) and
 *    renders through the DS Text primitive in the $link role.
 * 4. BackLink is exported from the components index and has
 *    stories, so Chromatic and the Android VR capture it.
 *
 * This is a source scan, not a render test: the failure happens in
 * Android's text layout, which no JS renderer in this repo
 * performs, and the invariant is a per-literal property of the
 * source (same rationale as test/glyphLineHeight.test.ts).
 * Comments are stripped before scanning so prose cannot satisfy —
 * or accidentally trip — the patterns.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const componentsDir = join(here, "../../..", "src", "widgets");
const source = readFileSync(join(componentsDir, "actions/BackLink.tsx"), "utf8");
const stories = readFileSync(join(componentsDir, "actions/BackLink.stories.tsx"), "utf8");
const index = readFileSync(join(componentsDir, "index.ts"), "utf8");

// Strip block and line comments so documented patterns in prose
// cannot pass the scan.
const code = source.replaceAll(/\/\*[\s\S]*?\*\//g, "").replaceAll(/(^|[^:])\/\/.*$/gm, "$1");

void test("BackLink source is readable and non-trivial", () => {
  assert.ok(code.length > 500, "expected the full BackLink source");
  assert.match(code, /export function BackLink/);
});

void test("the arrow is the Feather arrow-left BackIcon, not the ← text glyph (#95, #462)", () => {
  assert.ok(
    !code.includes("←"),
    "BackLink still renders the ← text glyph — its ink cannot center vertically on Android (#95); use the Feather arrow-left SVG (BackIcon) instead",
  );
  assert.match(
    code,
    /<BackIcon size=\{20\} color=\{arrowInk\} \/>/,
    "BackLink must render BackIcon at the fixed 20px size the stories/VR baselines show, in the resolved $link ink",
  );
  assert.ok(
    !code.includes("function BackArrow()") && !/rotate="-?45deg"/.test(code),
    "BackLink still defines the hand-drawn BackArrow bars — the custom drawing was cut off and is replaced by BackIcon (#462)",
  );
  const icon = readFileSync(join(componentsDir, "..", "icons", "BackIcon.tsx"), "utf8");
  const iconCode = icon.replaceAll(/\/\*[\s\S]*?\*\//g, "").replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
  assert.match(
    iconCode,
    /x1: "19", y1: "12", x2: "5", y2: "12"/,
    "BackIcon must carry the official Feather arrow-left shaft",
  );
  assert.match(
    iconCode,
    /points: "12 19 5 12 12 5"/,
    "BackIcon must carry the official Feather arrow-left head",
  );
  assert.match(
    iconCode,
    /export function BackIcon\(/,
    "BackIcon must export its component through the base Icon",
  );
});

void test("the row centers the arrow against the label by construction", () => {
  assert.match(code, /<Row\s+middle\s+gap="s"/, "the arrow and label lay out as one row");
  assert.match(
    code,
    /<Row\s+middle/,
    "flex centering (the Row's middle alignment) — not font metrics — centers the arrow",
  );
  assert.match(code, /minHeight=\{44\}/, "the press target keeps a 44px minimum height");
  assert.match(
    code,
    /platformAccessibilityProps\(\{ accessibilityRole: "link" \}\)/,
    'the back link exposes link semantics (an RN-supported role), routed through the platform translator so web renders role="link" instead of a raw accessibilityrole attribute (#237)',
  );
});

void test("the label defaults to the voice backLink slot and renders in the link role color", () => {
  assert.match(
    code,
    /props\.label \?\? voice\.backLink\.label/,
    "the default label comes from the voice object (#539)",
  );
  assert.match(
    code,
    /color="\$link"/,
    "the label renders in the $link role, like the ghost label it replaces",
  );
});

void test("BackLink is exported from the components index and has stories", () => {
  assert.match(
    index,
    /export \{ BackLink, type BackLinkProps \} from "\.\/actions\/BackLink\.js";/,
  );
  assert.match(stories, /title: "Widgets\/Actions & Navigation\/BackLink"/);
  assert.match(stories, /export const Default/);
});
