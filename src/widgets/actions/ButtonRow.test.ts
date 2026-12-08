/** Per-module tests split from layoutComponents.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";
import type { TestComponent } from "../../../test/layoutComponentsShared.js";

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
