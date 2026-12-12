/**
 * Tests for CircleSkeleton (#1032 tranche 7): a circular
 * skeleton bone — avatar and icon placeholders — sized by its
 * diameter (40 by default, the Avatar default) at the full
 * radius.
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

const code = readCode("src/widgets/feedback/CircleSkeleton.tsx");

const loadRuntime = createSsrLoader((dist) => ({ CircleSkeleton: dist.CircleSkeleton as TestComponent }));

type BoneElement = ReactElement<{ width?: number; height?: number; borderRadius?: number }>;
type CircleComponent = (props: { size?: number }) => BoneElement;

void test("CircleSkeleton is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.CircleSkeleton, "function", "CircleSkeleton must be exported");
});

void test("CircleSkeleton renders a SkeletonBone at the full radius", () => {
  assert.match(
    code,
    /<SkeletonBone width=\{size\} height=\{size\} borderRadius=\{tokens\.radii\.full\} \/>/,
    "the bone is a square at the diameter, rounded fully",
  );
  assert.match(code, /size = 40/, "the default diameter is 40");
});

void describe("CircleSkeleton element tree", () => {
  void test("defaults to a 40px circle", async () => {
    const { CircleSkeleton } = await loadRuntime();
    const el = (CircleSkeleton as unknown as CircleComponent)({});
    assert.equal(el.props.width, 40, "the default width is the 40 diameter");
    assert.equal(el.props.height, 40, "the height equals the diameter");
    assert.equal(el.props.borderRadius, 9999, "the radius is the full (9999) radius");
  });
  void test("a caller's size sets both dimensions", async () => {
    const { CircleSkeleton } = await loadRuntime();
    const el = (CircleSkeleton as unknown as CircleComponent)({ size: 20 });
    assert.equal(el.props.width, 20, "the width follows the size");
    assert.equal(el.props.height, 20, "the height follows the size");
  });
});

void describe("CircleSkeleton SSR", () => {
  void test("renders at the default and a custom size", async () => {
    const { CircleSkeleton } = await loadRuntime();
    const fallback = await renderToHtml(<CircleSkeleton />);
    assert.ok(fallback.length > 0, "the default circle renders");
    const small = await renderToHtml(<CircleSkeleton size={24} />);
    assert.ok(small.length > 0, "the sized circle renders");
  });
});
