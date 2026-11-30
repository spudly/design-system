/**
 * Contract test for PinnedHeaderShell (spudly/design-system#119,
 * the meals & planning tranche): the page shell extracted from
 * MealsHubPage's plans tab — a header pinned above a
 * self-scrolling content region.
 *
 * The pins hold the shell's shape: it paints the page
 * background (gray step 1) at full height, the header block
 * carries the page inset (16px sides and top, no bottom inset —
 * the content region owns its own top spacing), and the shell
 * renders no scroller of its own (the #188 constraint: the
 * content scrolls itself, never nested inside the shell's
 * scroll view). The root frame is platform-split (#705): the
 * bounded frame is native-only — on web the root only grows,
 * so content height is content-driven inside a footer shell
 * and the footer lands below the last content item (#547).
 * #746: the frame and the header block render as Col/Spacer —
 * the bounded frame is grow shrink, the web root grow.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { loadInternalDist } from "../../../test/internalDist.js";

const here = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(
  join(here, "../../..", "src", "widgets", "layout", "PinnedHeaderShell.tsx"),
  "utf8",
);
const code = source.replaceAll(/\/\*[\s\S]*?\*\//g, "").replaceAll(/(^|[^:])\/\/.*$/gm, "$1");

void test("PinnedHeaderShell is exported from the built internal components barrel", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  assert.equal(
    typeof dist.PinnedHeaderShell,
    "function",
    "PinnedHeaderShell must be exported from the internal components barrel",
  );
});

void test("the shell paints the page background and insets the header block", () => {
  assert.match(code, /backgroundColor=\{tokens\.colors\.gray\.gray1\}/);
  // #746: the header block is a Col with the 16px side inset
  // (px "l"); its 16px top inset is composed as a Spacer — no
  // parent gap can own it, and Col offers no single-side
  // padding. The bottom stays open: the content region owns
  // its own top spacing.
  assert.match(code, /<Col px="l">/);
  assert.match(code, /<Spacer y="l" \/>/);
});

void test("the bounded root frame is native-only — web grows in document flow (#705)", () => {
  // #746: the platform split is Col's grow (web) vs grow shrink
  // (native, flex: 1's translation), spread conditionally.
  assert.match(code, /isWeb \? \{ grow: true \} : \{ grow: true, shrink: true \}/);
  assert.ok(
    !/<Col\b[^>]*\bflex=\{1\}/.test(code),
    "the root must not carry an unconditional bounded flex: 1 frame",
  );
});

void test("the shell renders no scroller — the content region scrolls itself (#188)", () => {
  assert.ok(!code.includes("ScrollView"), "PinnedHeaderShell must not render a ScrollView");
  assert.ok(!code.includes("ScrollRegion"), "PinnedHeaderShell must not nest a scroll region");
  assert.match(code, /header: ReactNode;/);
  assert.match(code, /children: ReactNode;/);
});

const storySource = readFileSync(join(here, "PinnedHeaderShell.stories.tsx"), "utf8");
const storyCode = storySource
  .replaceAll(/\/\*[\s\S]*?\*\//g, "")
  .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");

void test("the story demonstrates the pinning: bound frame, overflowing content, header outside the scroller (#723)", () => {
  // The frame's height binds, so the content region has a
  // definite height to overflow.
  assert.match(storyCode, /height=\{480\}/);
  // The content decisively overflows the frame — with too few
  // lines nothing scrolls and the pinning is unobservable.
  const count = /length: (\d+)/.exec(storyCode);
  assert.ok(count, "the story must generate its content lines from a length");
  assert.ok(
    Number(count[1]) >= 25,
    `the story's content must overflow the 480px frame (got ${count[1]} lines)`,
  );
  // The story composes a bounded scroller as the shell's
  // children — the self-scrolling page a real consumer
  // composes — while the header is passed as the shell's
  // header prop, outside that scroller.
  assert.match(storyCode, /<ScrollView flex=\{1\} minHeight=\{0\}>/);
  const headerIndex = storyCode.indexOf("header={");
  assert.ok(headerIndex !== -1, "the story must compose the shell's header prop");
  assert.ok(
    headerIndex < storyCode.indexOf("<ScrollView"),
    "the header must be composed outside the story's scroller",
  );
});
