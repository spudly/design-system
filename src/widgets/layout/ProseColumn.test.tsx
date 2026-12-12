/**
 * Tests for ProseColumn (#1032 tranche 7): the prose document's
 * column — full width up to the 768px readable measure, centered,
 * with the 16px prose rhythm between blocks, rendered as a Col.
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

const code = readCode("src/widgets/layout/ProseColumn.tsx");

const loadRuntime = createSsrLoader((dist) => ({ ProseColumn: dist.ProseColumn as TestComponent }));

type ProseElement = ReactElement<{
  width?: string;
  maxWidth?: number;
  alignSelf?: string;
  gap?: string;
  children?: ReactNode;
}>;

void test("ProseColumn is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.ProseColumn, "function", "ProseColumn must be exported");
});

void test("ProseColumn owns its geometry: the 768px measure and the prose rhythm", () => {
  assert.match(code, /const PROSE_MAX_WIDTH = 768;/, "the readable measure is 768px");
  assert.match(
    code,
    /<Col width="100%" maxWidth=\{PROSE_MAX_WIDTH\} alignSelf="center" gap="l" \{\.\.\.rest\} \/>/,
    "the column is full-width, capped, centered, and gapped at l",
  );
  assert.match(
    code,
    /Omit<ColProps, "width" \| "maxWidth" \| "alignSelf" \| "gap">/,
    "callers cannot override the owned geometry",
  );
});

void describe("ProseColumn element tree", () => {
  void test("renders a Col carrying the owned geometry and the caller's children", async () => {
    const { ProseColumn } = await loadRuntime();
    const dist = await loadInternalDist();
    const el = ProseColumn({ children: "Prose block" }) as ProseElement;
    assert.equal(el.type, dist.Col, "ProseColumn renders Col directly");
    assert.equal(el.props.width, "100%", "the column is full width");
    assert.equal(el.props.maxWidth, 768, "the column caps at the prose measure");
    assert.equal(el.props.alignSelf, "center", "the column centers itself");
    assert.equal(el.props.gap, "l", "the block rhythm is gap l (16px)");
    assert.equal(el.props.children, "Prose block", "the caller's blocks pass through");
  });
});

void describe("ProseColumn SSR", () => {
  void test("renders the document's blocks", async () => {
    const { ProseColumn } = await loadRuntime();
    const html = await renderToHtml(<ProseColumn>{<span>{"Prose paragraph"}</span>}</ProseColumn>);
    assert.ok(html.includes("Prose paragraph"), "the prose block renders inside the column");
  });
});
