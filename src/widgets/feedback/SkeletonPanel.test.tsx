/**
 * Tests for SkeletonPanel (#1032 tranche 7): the padded,
 * full-width column a loading fallback's bones sit in — at
 * the 12px rhythm with the 16px panel inset, its geometry
 * owned by the panel (no spacing props for call sites).
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { ReactElement, ReactNode } from "react";

import { loadInternalDist } from "../../../test/internalDist.js";
import {
  createSsrLoader,
  renderToHtml,
  type LayoutFeedbackComponent as TestComponent,
} from "../../../test/layoutFeedbackSsr.js";
import { readCode } from "../../../test/sourceRead.js";

const code = readCode("src/widgets/feedback/SkeletonPanel.tsx");

const loadRuntime = createSsrLoader((dist) => ({ SkeletonPanel: dist.SkeletonPanel as TestComponent }));

type PanelElement = ReactElement<{
  width?: string;
  gap?: string;
  p?: string;
  children?: ReactNode;
}>;

void test("SkeletonPanel is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.SkeletonPanel, "function", "SkeletonPanel must be exported");
});

void test("SkeletonPanel owns its geometry: full width, m rhythm, l inset", () => {
  assert.match(
    code,
    /<Col width="100%" gap="m" p="l" \{\.\.\.rest\} \/>/,
    "the panel is a full-width Col at gap m with p l",
  );
  assert.match(
    code,
    /Omit<ColProps, "width" \| "gap" \| "p">/,
    "callers cannot override the owned width, gap, or padding",
  );
});

void describe("SkeletonPanel element tree", () => {
  void test("renders a Col carrying the owned geometry and the caller's bones", async () => {
    const { SkeletonPanel } = await loadRuntime();
    const dist = await loadInternalDist();
    const el = SkeletonPanel({ children: "Bone placeholder" }) as PanelElement;
    assert.equal(el.type, dist.Col, "SkeletonPanel renders Col directly");
    assert.equal(el.props.width, "100%", "the panel is full width");
    assert.equal(el.props.gap, "m", "the bone rhythm is gap m (12px)");
    assert.equal(el.props.p, "l", "the panel inset is p l (16px)");
    assert.equal(el.props.children, "Bone placeholder", "the caller's bones pass through");
  });
});

void describe("SkeletonPanel SSR", () => {
  void test("renders the bones placed inside it", async () => {
    const { SkeletonPanel } = await loadRuntime();
    const html = await renderToHtml(<SkeletonPanel>{<span>{"Panel bone"}</span>}</SkeletonPanel>);
    assert.ok(html.includes("Panel bone"), "the panel's content renders");
  });
});
