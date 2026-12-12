/**
 * Tests for Spacer (#1032 tranche 7): the fixed-size empty space —
 * a non-shrinking, aria-hidden View sized by the t-shirt spacing
 * scale on whichever axis the caller names.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { ReactElement } from "react";

import { loadInternalDist } from "../../../test/internalDist.js";
import {
  createSsrLoader,
  renderToHtml,
  type LayoutFeedbackComponent as TestComponent,
} from "../../../test/layoutFeedbackSsr.js";
import { readCode } from "../../../test/sourceRead.js";

const code = readCode("src/widgets/layout/Spacer.tsx");

const loadRuntime = createSsrLoader((dist) => ({ Spacer: dist.Spacer as TestComponent }));

type SpacerElement = ReactElement<{
  width?: number;
  height?: number;
  flexShrink?: number;
  "aria-hidden"?: boolean;
}>;
type SpacerComponent = (props: { x?: string; y?: string }) => SpacerElement;

void test("Spacer is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.Spacer, "function", "Spacer must be exported");
});

void test("Spacer sizes itself from the layout size scale and hides from assistive tech", () => {
  assert.match(code, /width=\{x === undefined \? undefined : layoutSizeValues\[x\]\}/, "x maps through the size scale");
  assert.match(code, /height=\{y === undefined \? undefined : layoutSizeValues\[y\]\}/, "y maps through the size scale");
  assert.match(code, /aria-hidden/, "the empty space is hidden from assistive tech");
  assert.match(code, /flexShrink=\{0\}/, "the space never shrinks");
});

void describe("Spacer element tree", () => {
  void test("x sizes the width only, at the scale's value", async () => {
    const { Spacer } = await loadRuntime();
    const el = (Spacer as unknown as SpacerComponent)({ x: "m" });
    assert.equal(el.props.width, 12, "x m resolves to spacing step 3 (12)");
    assert.equal(el.props.height, undefined, "no y means no height");
    assert.equal(el.props.flexShrink, 0, "the spacer does not shrink");
    assert.equal(el.props["aria-hidden"], true, "the spacer is aria-hidden");
  });
  void test("y sizes the height only, and a bare Spacer sizes neither axis", async () => {
    const { Spacer } = await loadRuntime();
    const tall = (Spacer as unknown as SpacerComponent)({ y: "xxl" });
    assert.equal(tall.props.height, 32, "y xxl resolves to spacing step 8 (32)");
    assert.equal(tall.props.width, undefined, "no x means no width");
    const bare = (Spacer as unknown as SpacerComponent)({});
    assert.equal(bare.props.width, undefined, "a bare spacer has no width");
    assert.equal(bare.props.height, undefined, "a bare spacer has no height");
  });
});

void describe("Spacer SSR", () => {
  void test("renders without error in both sized forms", async () => {
    const { Spacer } = await loadRuntime();
    const horizontal = await renderToHtml(<Spacer x="l" />);
    assert.equal(typeof horizontal, "string", "the horizontal spacer renders");
    const vertical = await renderToHtml(<Spacer y="s" />);
    assert.equal(typeof vertical, "string", "the vertical spacer renders");
  });
});
