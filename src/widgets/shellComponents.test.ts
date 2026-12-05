/* eslint-disable test-colocation/exact-base-name -- multi-module contract test: it pins the shell/heading components (SectionHeading and Toolbar) in this directory together, so no single sibling module is its subject; colocated in src/widgets with the components it covers per Stephen's 2026-12-05 ruling on PR #1059 — aggregate tests live beside the subjects they cover, not in a shared test/ bucket */
/**
 * Contract tests for the shipped shell/heading components of
 * the #119 dedupe set: SectionHeading (the canonical section
 * heading) and Toolbar (the recipedetail tranche's pinned bar).
 * Each owns its treatment outright — the pins hold the
 * treatments and the built-barrel exports. (ScreenShell, the
 * set's fixed-shell frame, was retired by #741: its frame is
 * inlined into RecipeDetailPage and ScrollShell, and its pins
 * moved with it. StatusMessage retired into CenteredText,
 * src/widgets/content/CenteredText.test.ts, in the dedupe.)
 *
 * Converted from source scans to runtime checks in #981:
 * Toolbar is called directly and the Row it returns is
 * inspected — the bar's inset, gap, wrap, and hairline divider
 * ARE the props on that element; SectionHeading's heading
 * semantics are asserted on its SSR-rendered output. Deleted:
 * the ToolbarProps Omit scan and SectionHeading's
 * no-padding scan — the prop shape is enforced by the
 * TypeScript build, not a test, and a padding absence is not
 * observable from rendered output.
 */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { createElement } from "react";
import type { ReactNode } from "react";

import { loadInternalDist } from "../../test/internalDist.js";
import { renderSsr } from "../../test/ssrRuntime.js";

type TestElement = {
  type: unknown;
  props: Record<string, unknown>;
};
type TestComponent = (props: Record<string, unknown>) => TestElement;

void test("the shell components are exported from the built internal components barrel", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  for (const name of ["SectionHeading", "Toolbar"]) {
    assert.equal(
      typeof dist[name],
      "function",
      `${name} must be exported from the internal components barrel`,
    );
  }
});

void test("Toolbar owns the pinned bar's inset, gap, wrap, and hairline divider", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  const Toolbar = dist.Toolbar as TestComponent;
  const element = Toolbar({ children: "bar content" });
  assert.equal(element.type, dist.Row, "the bar renders a Row (#746 Option B: no styled root)");
  assert.equal(element.props.wrap, true, "the bar wraps");
  assert.equal(element.props.middle, true, "the bar centers its items vertically");
  assert.equal(element.props.gap, "s", "the bar owns its gap");
  assert.equal(element.props.px, "l", "the bar owns its horizontal inset");
  assert.equal(element.props.py, "m", "the bar owns its vertical inset");
  assert.equal(element.props.borderBottomWidth, 1, "the bar carries the hairline divider");
  const tokens = dist.tokens as { colors: { gray: { gray2: string } } };
  assert.equal(
    element.props.borderBottomColor,
    tokens.colors.gray.gray2,
    "the divider is the gray2 hairline",
  );
  assert.equal(element.props.children, "bar content", "caller content passes through");
});

void test("SSR: SectionHeading carries the header role at level 2 (#317)", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  const SectionHeading = dist.SectionHeading as (props: Record<string, unknown>) => ReactNode;
  const html = await renderSsr(createElement(SectionHeading, null, "Ingredients"));
  const heading = /<[a-zA-Z][^>]*role="heading"[^>]*>/.exec(html)?.[0];
  assert.ok(heading, "the heading renders with the heading role");
  assert.ok(heading.includes('aria-level="2"'), "the heading is level 2, under the page title");
  assert.ok(html.includes("Ingredients"), "the heading text renders");
});
