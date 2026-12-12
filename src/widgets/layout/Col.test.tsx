/**
 * Tests for Col (#1032 tranche 7): the vertical layout primitive —
 * a YStack whose layout comes only from the strict semantic prop
 * subset, translated to the vertical axis by resolveLayoutStyle.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { ReactElement, ReactNode } from "react";

import {
  createSsrLoader,
  loadInternalDist,
  readCode,
  renderToHtml,
  type LayoutFeedbackComponent as TestComponent,
} from "../../../test/layoutFeedbackSsr.js";

const code = readCode("src/widgets/layout/Col.tsx");

const loadRuntime = createSsrLoader((dist) => ({ Col: dist.Col as TestComponent }));

type ColElement = ReactElement<{
  gap?: number;
  justifyContent?: string;
  alignItems?: string;
  flexGrow?: number;
  flexShrink?: number;
  children?: ReactNode;
}>;
type ColComponent = (props: Record<string, unknown>) => ColElement;

void test("Col is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.Col, "function", "Col must be exported");
});

void test("Col resolves its semantic props for the vertical axis onto a YStack", () => {
  assert.match(code, /resolveLayoutStyle\("col", \{/, "Col resolves through the col axis");
  assert.match(
    code,
    /<YStack \{\.\.\.resolved\} \{\.\.\.rest\} \/>/,
    "the resolved style reaches the YStack",
  );
  assert.match(
    code,
    /LayoutAlignProps/,
    "Col's props are the shared semantic subset plus YStack's rest",
  );
});

void describe("Col element tree", () => {
  void test("top/center/grow and the gap size resolve to concrete flex values", async () => {
    const { Col } = await loadRuntime();
    const el = (Col as unknown as ColComponent)({
      top: true,
      center: true,
      grow: true,
      gap: "s",
      children: "x",
    });
    assert.equal(el.props.justifyContent, "flex-start", "top is the col main-axis start");
    assert.equal(el.props.alignItems, "center", "center is the col cross-axis center");
    assert.equal(el.props.flexGrow, 1, "grow true resolves to flexGrow 1");
    assert.equal(el.props.gap, 8, "gap s resolves to spacing step 2 (8)");
  });
  void test("between distributes on the main axis and padding resolves uniformly", async () => {
    const { Col } = await loadRuntime();
    const el = (Col as unknown as ColComponent)({ between: true, px: "l", children: "x" });
    assert.equal(
      el.props.justifyContent,
      "space-between",
      "between distributes the col's children",
    );
    assert.equal(
      (el.props as { paddingHorizontal?: number }).paddingHorizontal,
      16,
      "px l resolves to spacing step 4 (16)",
    );
  });
});

void describe("Col SSR", () => {
  void test("renders its children", async () => {
    const { Col } = await loadRuntime();
    const html = await renderToHtml(<Col gap="s">{<span>{"Column child"}</span>}</Col>);
    assert.ok(html.includes("Column child"), "the col's child renders");
  });
});
