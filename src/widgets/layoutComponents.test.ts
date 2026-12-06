/* eslint-disable test-colocation/exact-base-name -- multi-module contract test: it pins the purpose-named layout components in this directory together, so no single sibling module is its subject; colocated in src/widgets with the components it covers per Stephen's 2026-12-05 ruling on PR #1059 — aggregate tests live beside the subjects they cover, not in a shared test/ bucket */
/**
 * Contract tests for the purpose-named layout components
 * (spudly/design-system#119, Stephen's design correction
 * 2026-10-29): there is no generic parameterized Column/Row in
 * the page-facing API — each layout need ships as a separate
 * component named for what it contains, the component owns its
 * spacing outright, and call sites pass no spacing props at all
 * (no scale steps, no role/variant prop, no margins:
 * spaceBefore/spaceAfter are abolished in all cases, and
 * separation between blocks is the parent stack's gap).
 *
 * - ButtonRow: a row of action buttons — gap "m" (12px) and
 *   wrap. Separation from the content it follows is the
 *   parent's (a stack's gap, a card's internal gap), never the
 *   bar's own margin.
 * - FieldRow: a search field with its button — gap "s" (8px),
 *   stretch (the equal-height contract, #476: field and button
 *   render at one height; SearchRow, which differed only in
 *   that stretch, was consolidated into it — #481).
 * - Center: centers a single child — boolean `horizontal` /
 *   `vertical`, both defaulting to true, plus the semantic
 *   `fill` variant (grow to the parent's offered height).
 * #746 (2026-11-24) eliminated the style-only stack wrappers
 * (the rhythm family — CardStack, SectionStack, ListStack,
 * ButtonStack, FormStack, and the rest — and the alignment /
 * special family: BannerRow, CenteredRow, CompactRow, EndRow,
 * StartStack, PanelStack, HeroStack, ListHeaderStack,
 * SpacedTopStack, Grow, and the catalog columns/row):
 * their consumers compose Row / Col
 * directly with the matching semantic props, and the export
 * pins below hold that the wrappers do not survive as API.
 *
 * Converted from source scans to runtime checks in #981: the
 * layout components are plain function components, so each is
 * called directly and the element it returns is inspected —
 * the gap/wrap/stretch/centering props on the returned Row /
 * Col ARE the rendered contract (the ButtonRow.test.ts /
 * CenteredText.test.ts pattern). The fields' `grow` flag is
 * pinned on the built modules' type surfaces (built-artifact
 * reads). Deleted: the Omit / prop-shape source scans (types
 * are enforced by the TypeScript build, not a test), the
 * field grow-path geometry scans and Button's grow-basis
 * scan (styled-component geometry, not observable on the
 * returned elements), and the banned-prop source scan (the
 * prop surface is the built type surface, not a test).
 *
 * The dist import needs the harness's react-native-svg stub
 * registered first, so this file imports registerSvgStub.ts
 * before anything else.
 */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readRepoFile } from "../../test/sourceRead.js";
import { loadInternalDist } from "../../test/internalDist.js";

type TestElement = {
  type: unknown;
  props: Record<string, unknown>;
};
type TestComponent = (props: Record<string, unknown>) => TestElement;

void test("the layout components are exported from the built internal components barrel", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  for (const name of ["ButtonRow", "FieldRow", "Center"]) {
    assert.equal(
      typeof dist[name],
      "function",
      `${name} must be exported from the internal components barrel`,
    );
  }
  // #746 supersedes the #119 ban on a generic Row: Row / Col /
  // Spacer are now the approved strict-prop-subset layout
  // primitives (Stephen's prop table, 2026-11-21), exported from
  // the barrel and pinned by RowColSpacer.test.ts.
  for (const name of ["Row", "Col", "Spacer"]) {
    assert.equal(
      typeof dist[name],
      "function",
      `${name} must be exported from the internal components barrel (#746)`,
    );
  }
  assert.equal(
    dist.Column,
    undefined,
    "the generic step-prop Column must not survive as page-facing API (#119)",
  );
  assert.equal(
    dist.FieldStack,
    undefined,
    "FieldStack was combined into FormStack (#477) and must not survive as package API",
  );
  // #746 eliminated the style-only stack wrappers: consumers
  // compose Col with the matching t-shirt gap instead.
  for (const name of [
    "ButtonStack",
    "CardStack",
    "CompactStack",
    "ContentStack",
    "FormStack",
    "LinkStack",
    "ListStack",
    "ProseStack",
    "SectionStack",
    "TightStack",
    "BannerRow",
    "CenteredRow",
    "CompactRow",
    "EndRow",
    "StartStack",
    "PanelStack",
    "HeroStack",
    "ListHeaderStack",
    "SpacedTopStack",
    "Grow",
    "CatalogCardColumn",
    "CatalogListColumn",
    "CatalogRow",
  ]) {
    assert.equal(
      dist[name],
      undefined,
      `${name} was eliminated by #746 and must not survive as package API`,
    );
  }
});

void test("ButtonRow owns the action bar's gap and wrap; separation from preceding content is the parent's", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  const ButtonRow = dist.ButtonRow as TestComponent;
  const element = ButtonRow({ children: "actions" });
  assert.equal(element.type, dist.Row, "the bar renders a Row (#746 Option B: no styled root)");
  assert.equal(element.props.wrap, true, "the bar wraps");
  assert.equal(element.props.gap, "m", "the bar owns the 12px gap");
  assert.equal(element.props.top, true, "the bar top-aligns its buttons");
  assert.equal(
    element.props.marginTop,
    undefined,
    "ButtonRow must not carry a margin — separation from the content it follows belongs to the parent (#119)",
  );
});

void test("FieldRow owns the search row's gap and stretch — the equal-height contract (#476)", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  const FieldRow = dist.FieldRow as TestComponent;
  const element = FieldRow({ children: "field and action" });
  assert.equal(element.type, dist.Row, "the row renders a Row (#746: no styled root)");
  assert.equal(element.props.gap, "s", "the row owns the 8px gap");
  assert.equal(element.props.stretch, true, "the row stretches its children to one height");
});

void test("Center centers a single child on boolean dimensions, with a semantic fill variant", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  const Center = dist.Center as TestComponent;
  // #746 (Option B): no styled root — the booleans translate to
  // Col's semantic props: horizontal is the cross axis (center,
  // or stretch when off), vertical the main axis (middle, or
  // top when off), and fill is flex: 1's grow/shrink translation.
  const centered = Center({ children: "notice" });
  assert.equal(centered.type, dist.Col, "Center renders a Col");
  assert.equal(centered.props.center, true, "horizontal centering defaults on");
  assert.equal(centered.props.middle, true, "vertical centering defaults on");
  assert.equal(centered.props.grow, undefined, "no fill by default");
  const off = Center({ children: "notice", horizontal: false, vertical: false });
  assert.equal(off.props.stretch, true, "horizontal off stretches the cross axis");
  assert.equal(off.props.top, true, "vertical off top-aligns the main axis");
  const filled = Center({ children: "notice", fill: true });
  assert.equal(filled.props.grow, true, "fill grows to the parent's offered height");
  assert.equal(filled.props.shrink, true, "fill also shrinks (the flex: 1 translation)");
});

void test("the retired filter-bar shells stay off the built surface", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  assert.equal(
    dist.FilterBar,
    undefined,
    "FilterBar was this tranche's local shell — the #119 dedupe subsumed it into the shared catalog filter bar (itself removed in the #973 rework) and it must not survive as package API",
  );
  assert.equal(
    dist.SearchRow,
    undefined,
    "SearchRow duplicated FieldRow except for its stretch alignment — the #481 consolidation folded it into FieldRow and it must not survive as package API",
  );
  assert.equal(
    dist.ChoiceRow,
    undefined,
    "ChoiceRow was this tranche's local chooser row — the #119 dedupe retired it with the chips and it must not survive as package API",
  );
});

void test("the fields' grow flag is part of the built prop surfaces (#119)", () => {
  for (const [name, rel] of [
    ["TextField", "dist/widgets/form/TextField.d.ts"],
    ["SearchField", "dist/widgets/form/SearchField.d.ts"],
    ["SelectField", "dist/widgets/form/SelectField.d.ts"],
  ] as const) {
    assert.match(
      readRepoFile(rel),
      /grow\?: boolean;/,
      `${name}Props must carry the optional grow flag (the field takes its row's remaining width / fills its height on the grow path, #476)`,
    );
  }
});
