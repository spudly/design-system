/** Per-module tests split from skeletonLoading.test.tsx (#1103). */
import "../../../test/registerSvgStub.js";
import "../../../test/registerReactNativeWideStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as skeletonLoading from "../../../test/skeletonLoadingShared.js";

void test("TextSkeleton tolerates non-finite line counts", async () => {
  const { loadRuntime, renderToHtml, hiddenBones } = skeletonLoading;
  const { TextSkeleton } = await loadRuntime();
  const nanHtml = await renderToHtml(<TextSkeleton lines={Number.NaN} />);
  assert.equal(hiddenBones(nanHtml), 1, "a NaN line count falls back to exactly 1 bone");
  const infHtml = await renderToHtml(<TextSkeleton lines={Number.POSITIVE_INFINITY} />);
  assert.equal(hiddenBones(infHtml), 1, "an infinite line count falls back to exactly 1 bone");
});

void test("TextSkeleton lines occupy their size's line box, bone centered", async () => {
  const { loadRuntime, renderToHtml, hiddenBones } = skeletonLoading;
  const { TextSkeleton } = await loadRuntime();
  const md = await renderToHtml(<TextSkeleton lines={2} />);
  assert.equal(hiddenBones(md), 2, "a 2-line TextSkeleton renders exactly 2 bones");
  assert.ok(md.includes("height:18px"), "a default (md) line occupies the 18px line box");
  assert.ok(md.includes("height:12px"), "the md bone is 12px, centered in its box");
  const lg = await renderToHtml(<TextSkeleton size="lg" lines={1} />);
  assert.ok(lg.includes("height:21px"), "an lg line occupies the 21px line box");
  assert.ok(lg.includes("height:14px"), "the lg bone is 14px");
});
