/**
 * Tests for BoxSkeleton (#1032 tranche 7): a rectangular
 * skeleton bone — media blocks, cards, chart areas — at the
 * card radius, filling its parent by default at 120 tall,
 * holding an aspect ratio instead of a fixed height when one
 * is given.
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

const code = readCode("src/widgets/feedback/BoxSkeleton.tsx");

const loadRuntime = createSsrLoader((dist) => ({ BoxSkeleton: dist.BoxSkeleton as TestComponent }));

type BoneElement = ReactElement<{
  width?: number | string;
  height?: number;
  aspectRatio?: number;
  borderRadius?: string;
}>;
type BoxComponent = (props: { width?: number; height?: number; aspectRatio?: number }) => BoneElement;

void test("BoxSkeleton is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.BoxSkeleton, "function", "BoxSkeleton must be exported");
});

void test("BoxSkeleton renders a SkeletonBone at the card radius", () => {
  assert.match(code, /borderRadius="\$radiusMd"/, "the bone takes the card radius");
  assert.match(
    code,
    /\{\.\.\.\(aspectRatio === undefined \? \{ height \} : \{ aspectRatio \}\)\}/,
    "an aspect ratio replaces the fixed height; otherwise the height applies",
  );
});

void describe("BoxSkeleton element tree", () => {
  void test("defaults to filling the parent at 120 tall", async () => {
    const { BoxSkeleton } = await loadRuntime();
    const el = (BoxSkeleton as unknown as BoxComponent)({});
    assert.equal(el.props.width, "100%", "the default width fills the parent");
    assert.equal(el.props.height, 120, "the default height is 120");
    assert.equal(el.props.aspectRatio, undefined, "no aspect ratio by default");
    assert.equal(el.props.borderRadius, "$radiusMd", "the bone carries the card radius");
  });
  void test("an aspect ratio drops the fixed height", async () => {
    const { BoxSkeleton } = await loadRuntime();
    const el = (BoxSkeleton as unknown as BoxComponent)({ width: 64, height: 64, aspectRatio: 1.5 });
    assert.equal(el.props.width, 64, "the caller's width reaches the bone");
    assert.equal(el.props.aspectRatio, 1.5, "the aspect ratio reaches the bone");
    assert.equal(el.props.height, undefined, "the fixed height is ignored when an aspect ratio is set");
  });
});

void describe("BoxSkeleton SSR", () => {
  void test("renders in both sizing forms", async () => {
    const { BoxSkeleton } = await loadRuntime();
    const fixed = await renderToHtml(<BoxSkeleton width={80} height={48} />);
    assert.ok(fixed.length > 0, "the fixed-size bone renders");
    const shaped = await renderToHtml(<BoxSkeleton aspectRatio={16 / 9} />);
    assert.ok(shaped.length > 0, "the aspect-shaped bone renders");
  });
});
