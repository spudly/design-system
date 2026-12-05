/* eslint-disable test-colocation/exact-base-name -- multi-module guard test: it pins the landing components (Hero, CtaRow, FeatureCard) in this directory together, so no single sibling module is its subject; colocated in src/widgets with the components it covers per Stephen's 2026-12-05 ruling on PR #1059 — aggregate tests live beside the subjects they cover, not in a shared test/ bucket */
/**
 * Guard for the landing components (spudly/design-system#171,
 * extracted for #119, folded back 2026-10-29, geometry
 * re-extracted #119 tranche 2): Hero, CtaRow, and FeatureCard
 * were extracted from LandingPage in the public-pages
 * de-styling tranche, but Stephen's no-new-components rule for
 * tranche PRs (2026-10-29) required a tranche PR to add
 * nothing under src/widgets/ — they had no second consumer,
 * so they were composed back into LandingPage. Tranche 2 of
 * the refreshed #119 inventory superseded the guard for the
 * geometry: the hero, CTA-row, and grid geometry now live in
 * the generic widgets — StackedButtonRow and CardGrid (the
 * hero's geometry lived in HeroStack until #746 eliminated it
 * for a Col composition in the page; CardGrid returns under
 * its old name as a generic card grid, not the page-specific
 * component that was eliminated), while Hero, CtaRow, and
 * FeatureCard stay eliminated.
 *
 * (There is also no CtaLink component: it duplicated Button's
 * href form and was deleted on Stephen's ruling on PR #311 —
 * the landing's CTAs are <Button href>. The page-level SSR
 * pins for the rendered anchors and headings live in
 * src/pages/eciperay/LandingPage.test.ts.)
 *
 * Converted from source scans to runtime checks in #981: the
 * eliminated components' absence is pinned on the built
 * widgets surface (runtime exports and the built barrel's
 * type surface), and the treatments are pinned where they now
 * live by calling StackedButtonRow and CardGrid directly and
 * inspecting the elements they return — CardGrid's clone
 * sizing (flex 1, 260px basis, the $2 internal rhythm) is on
 * the returned children. Deleted: the file-absence checks
 * (absence of a source file is not a runtime contract; the
 * built surface above is what consumers can reach) and the
 * LandingPage composition scans (page-composition scans are
 * pinned by the page's own tests).
 */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { createElement } from "react";

import { readRepoFile } from "../../test/sourceRead.js";
import { loadInternalDist } from "../../test/internalDist.js";

type TestElement = {
  type: unknown;
  props: Record<string, unknown>;
};
type TestComponent = (props: Record<string, unknown>) => TestElement;

function flatItems(element: TestElement): TestElement[] {
  const children: unknown = element.props.children;
  const list: unknown[] = Array.isArray(children) ? children.flat() : [children];
  return list as TestElement[];
}

const ELIMINATED = ["Hero", "CtaRow", "FeatureCard"];

void test("the landing components are not library components anymore", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  const barrelTypes = readRepoFile("dist/widgets/index.d.ts");
  for (const name of ELIMINATED) {
    assert.equal(
      dist[name],
      undefined,
      `${name} must not be exported from the internal components barrel — it is composed inside LandingPage`,
    );
    assert.ok(!barrelTypes.includes(name), `the built barrel must not name ${name}`);
  }
  // CtaLink duplicated Button's href form and was deleted
  // (Stephen's ruling, PR #311): it must not come back either.
  assert.equal(dist.CtaLink, undefined, "CtaLink must not be exported — use Button's href form");
  assert.ok(!barrelTypes.includes("CtaLink"), "the built barrel must not name CtaLink");
});

void test("the CTA row treatment lives in StackedButtonRow: stacks narrow, rows on web, never wrapping", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  const StackedButtonRow = dist.StackedButtonRow as TestComponent;
  const element = StackedButtonRow({ children: "ctas" });
  assert.equal(element.type, dist.Col, "the row renders a Col");
  assert.equal(
    element.props.flexDirection,
    "web:row",
    "the CTAs stack in a column and row out on web",
  );
  assert.equal(element.props.gap, "m", "the row owns the 12px gap");
  assert.equal(element.props.center, true, "the row centers cross-axis");
  assert.equal(element.props.middle, true, "the row centers main-axis");
  assert.equal(element.props.wrap, undefined, "the CTA row never wraps");
  assert.equal(element.props.children, "ctas", "caller buttons pass through");
});

void test("the feature grid treatment lives in CardGrid: 260px flex basis, wrapping grid", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  const CardGrid = dist.CardGrid as TestComponent;
  const card = createElement("div", { key: "f1" }, "Feature");
  const element = CardGrid({ children: [card] });
  assert.equal(element.type, dist.Row, "the grid renders a Row");
  assert.equal(element.props.wrap, true, "the grid wraps");
  assert.equal(element.props.gap, "m", "the grid owns the 12px gap");
  const sized = flatItems(element).filter(Boolean);
  assert.equal(sized.length, 1, "the card passes through");
  assert.equal(sized[0].props.flex, 1, "the grid grows each card to share its row");
  assert.equal(sized[0].props.flexBasis, 260, "the grid's wrap basis is 260px");
  assert.equal(sized[0].props.gap, "$2", "the grid sets each card's internal rhythm");
});
