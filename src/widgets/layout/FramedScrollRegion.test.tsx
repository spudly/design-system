/**
 * Tests for FramedScrollRegion (#1032 tranche 7): a bounded
 * scroll region in a bordered frame — hairline border and the
 * extra-large radius, capped at 256px tall, with the border
 * turning transparent while loading.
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

const code = readCode("src/widgets/layout/FramedScrollRegion.tsx");

const loadRuntime = createSsrLoader((dist) => ({ FramedScrollRegion: dist.FramedScrollRegion as TestComponent }));

type FrameElement = ReactElement<{
  borderWidth?: number;
  borderColor?: string;
  borderRadius?: string;
  maxHeight?: number;
  overflow?: string;
  children?: ReactNode;
}>;

void test("FramedScrollRegion is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.FramedScrollRegion, "function", "FramedScrollRegion must be exported");
});

void test("the frame is a 256px-capped bordered Col around a ScrollView", () => {
  assert.match(code, /borderWidth=\{1\}/, "the frame carries the hairline border");
  assert.match(code, /borderRadius="\$radiusXl"/, "the frame takes the extra-large radius");
  assert.match(code, /maxHeight=\{256\}/, "the region caps at 256px tall");
  assert.match(code, /<ScrollView>\{children\}<\/ScrollView>/, "the content scrolls inside the frame");
  assert.match(
    code,
    /loading \? "transparent" : tokens\.colors\.gray\.gray3/,
    "loading hides the hairline; otherwise it is gray3",
  );
});

void describe("FramedScrollRegion element tree", () => {
  void test("the default frame carries the gray3 hairline and the height cap", async () => {
    const { FramedScrollRegion } = await loadRuntime();
    const el = FramedScrollRegion({ children: "Picker rows" }) as FrameElement;
    assert.equal(el.props.borderWidth, 1, "the border is a hairline");
    assert.equal(el.props.borderColor, "#e5e5e5", "the border color is gray3");
    assert.equal(el.props.maxHeight, 256, "the frame caps at 256px");
    assert.equal(el.props.overflow, "hidden", "the frame clips the scrolled content");
    const scroller = el.props.children as ReactElement<{ children?: ReactNode }>;
    assert.equal(scroller.props.children, "Picker rows", "the content renders inside the ScrollView");
  });
  void test("loading turns the border transparent", async () => {
    const { FramedScrollRegion } = await loadRuntime();
    const el = FramedScrollRegion({ loading: true, children: "Skeleton rows" }) as FrameElement;
    assert.equal(el.props.borderColor, "transparent", "no visible hairline around skeleton rows");
  });
});

void describe("FramedScrollRegion SSR", () => {
  void test("renders the region's content", async () => {
    const { FramedScrollRegion } = await loadRuntime();
    const html = await renderToHtml(<FramedScrollRegion>{<span>{"Scrollable rows"}</span>}</FramedScrollRegion>);
    assert.ok(html.includes("Scrollable rows"), "the region's content renders");
  });
});
