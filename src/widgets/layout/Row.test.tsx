/**
 * Tests for Row (#1032 tranche 7): the horizontal layout
 * primitive — an XStack whose layout comes only from the strict
 * semantic prop subset, translated to the horizontal axis by
 * resolveLayoutStyle.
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

const code = readCode("src/widgets/layout/Row.tsx");

const loadRuntime = createSsrLoader((dist) => ({ Row: dist.Row as TestComponent }));

type RowElement = ReactElement<{
  gap?: number;
  justifyContent?: string;
  alignItems?: string;
  flexWrap?: string;
  children?: ReactNode;
}>;
type RowComponent = (props: Record<string, unknown>) => RowElement;

void test("Row is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.Row, "function", "Row must be exported");
});

void test("Row resolves its semantic props for the horizontal axis onto an XStack", () => {
  assert.match(code, /resolveLayoutStyle\("row", \{/, "Row resolves through the row axis");
  assert.match(code, /<XStack \{\.\.\.resolved\} \{\.\.\.rest\} \/>/, "the resolved style reaches the XStack");
  assert.match(code, /LayoutAlignProps/, "Row's props are the shared semantic subset plus XStack's rest");
});

void describe("Row element tree", () => {
  void test("left/middle/wrap and the gap size resolve to concrete flex values", async () => {
    const { Row } = await loadRuntime();
    const el = (Row as unknown as RowComponent)({ left: true, middle: true, wrap: true, gap: "m", children: "x" });
    assert.equal(el.props.justifyContent, "flex-start", "left is the row main-axis start");
    assert.equal(el.props.alignItems, "center", "middle is the row cross-axis center");
    assert.equal(el.props.flexWrap, "wrap", "wrap true resolves to flexWrap wrap");
    assert.equal(el.props.gap, 12, "gap m resolves to spacing step 3 (12)");
  });
  void test("right/bottom resolve to the flex ends", async () => {
    const { Row } = await loadRuntime();
    const el = (Row as unknown as RowComponent)({ right: true, bottom: true, children: "x" });
    assert.equal(el.props.justifyContent, "flex-end", "right is the row main-axis end");
    assert.equal(el.props.alignItems, "flex-end", "bottom is the row cross-axis end");
  });
});

void describe("Row SSR", () => {
  void test("renders its children in order", async () => {
    const { Row } = await loadRuntime();
    const html = await renderToHtml(
      <Row gap="s">
        {<span>{"First cell"}</span>}
        {<span>{"Second cell"}</span>}
      </Row>,
    );
    assert.ok(html.includes("First cell"), "the first child renders");
    assert.ok(html.includes("Second cell"), "the second child renders");
    assert.ok(html.indexOf("First cell") < html.indexOf("Second cell"), "order is preserved");
  });
});
