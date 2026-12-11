/**
 * Contract + behavior tests for LazySlot (#438 Part 5): the
 * internal view a page renders host-supplied lazy content
 * through, so hosts stop importing ChunkErrorBoundary.
 *
 * The contracts pinned here:
 * 1. LazySlot is exported from the built views barrel and —
 *    since the #1162/#1164 host-inlining tranche — from the
 *    built package root as a named exception (asserted against
 *    the built root's dist type surface — a built-artifact
 *    read): the shell page renders it, so an inlined host copy
 *    of the shell composes it from the root.
 * 2. The composition is exactly the established one: the internal
 *    ChunkErrorBoundary (whose fallback — the error Alert plus
 *    the "Reload the app" recovery — is pinned by its own tests)
 *    around a Suspense whose fallback is the DS loading state
 *    (a skeleton panel of box and text bones filling the slot
 *    region — no Spinner).
 *
 * Converted from source scans to runtime checks in #733
 * tranche 5: the composition was already exercised against the
 * built view; the Suspense fallback's skeleton composition is
 * now asserted on the returned element tree (SkeletonPanel
 * holding BoxSkeleton / TextSkeleton children) instead of by
 * reading the source, and the barrel/root absence checks run
 * against the built modules. Deleted: the type-alias scan
 * (types are enforced by the TypeScript build, not a test —
 * Stephen, 2026-11-20) and the stories source scan (story
 * coverage is not runtime-observable from the built package).
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { Suspense } from "react";
import type { ReactNode } from "react";

import "../../../test/registerSvgStub.js";

const onReload = () => { /* noop */ };

/** Structural shape of the element tree LazySlot returns. */
type FallbackElement = {
  type: unknown;
  props: { children?: ReactNode };
};
type SuspenseElement = {
  type: unknown;
  props: { children: ReactNode; fallback: FallbackElement };
};
type BoundaryElement = {
  type: unknown;
  props: { onReload?: (() => void) | undefined; children: SuspenseElement };
};
type LazySlotProps = {
  children: ReactNode;
  onReload?: () => void;
};

/** The built-output surfaces this test reads. */
type ViewsRuntime = {
  LazySlot: (props: LazySlotProps) => BoundaryElement;
  ChunkErrorBoundary: unknown;
};
type WidgetsRuntime = {
  SkeletonPanel: unknown;
  BoxSkeleton: unknown;
  TextSkeleton: unknown;
  Spinner: unknown;
};

const distViewsRaw = (await import("../../../dist/views/index.js")) as Record<string, unknown>;
const distViews: ViewsRuntime = {
  LazySlot: distViewsRaw.LazySlot as ViewsRuntime["LazySlot"],
  ChunkErrorBoundary: distViewsRaw.ChunkErrorBoundary,
};
const distWidgetsRaw = (await import("../../../dist/widgets/index.js")) as Record<string, unknown>;
const distWidgets: WidgetsRuntime = {
  SkeletonPanel: distWidgetsRaw.SkeletonPanel,
  BoxSkeleton: distWidgetsRaw.BoxSkeleton,
  TextSkeleton: distWidgetsRaw.TextSkeleton,
  Spinner: distWidgetsRaw.Spinner,
};
// The built root's type surface (a dist artifact, not source):
// the named-exception export names it.
const rootTypes = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../..", "dist", "index.d.ts"),
  "utf8",
);

void test("LazySlot is exported from the built views barrel and the built package root", () => {
  assert.equal(typeof distViews.LazySlot, "function");
  assert.match(rootTypes, /LazySlot/, "the root export is the #1162/#1164 named exception");
});

void test("the slot composes the internal boundary around a Suspense", () => {
  const element = distViews.LazySlot({ children: "surface content" });
  assert.equal(
    element.type,
    distViews.ChunkErrorBoundary,
    "the outer element is the internal ChunkErrorBoundary — its fallback is the established one",
  );
  assert.equal(
    element.props.onReload,
    undefined,
    "no recovery override is forwarded when the caller supplies none",
  );
  const suspense = element.props.children;
  assert.equal(suspense.type, Suspense, "the boundary wraps a Suspense");
  assert.equal(suspense.props.children, "surface content", "the slotted content renders untouched");
  // The Suspense fallback is the DS loading state (#278
  // tranche 3): a skeleton panel holding box and text bones
  // filling the slot region — the incoming component's shape
  // is unknown by definition, so the fallback mirrors no
  // particular layout, and it renders no Spinner.
  const fallback = suspense.props.fallback;
  assert.ok(fallback, "the Suspense carries a fallback");
  assert.equal(fallback.type, distWidgets.SkeletonPanel, "the fallback is a skeleton panel");
  const bones = fallback.props.children;
  const boneTypes = new Set(
    (Array.isArray(bones) ? bones : [bones]).map((b) => (b as { type?: unknown } | null)?.type),
  );
  assert.ok(boneTypes.has(distWidgets.BoxSkeleton), "the fallback renders box skeletons");
  assert.ok(boneTypes.has(distWidgets.TextSkeleton), "the fallback renders text skeletons");
  assert.ok(!boneTypes.has(distWidgets.Spinner), "the fallback renders no spinner");
});

void test("a caller-supplied onReload is forwarded to the boundary", () => {
  const element = distViews.LazySlot({ children: "surface content", onReload });
  assert.equal(element.props.onReload, onReload);
});
