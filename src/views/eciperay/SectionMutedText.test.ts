/**
 * Tests for SectionMutedText (#1032 tranche 9): a section
 * card's muted intro line with its loading treatment — while
 * loading, a two-line TextSkeleton bone stands in for the
 * copy (one line left everything below shifted, #579);
 * otherwise the copy renders as muted Text. An internal
 * helper (not on its per-component view subpath), called directly and its
 * element inspected, the DetailRow pattern.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";
import { createDistModuleLoader } from "../../../test/contentFormWidgetsSsr.js";

type MutedElement = {
  type: unknown;
  props: { size?: string; lines?: number; variant?: string; children?: string };
};

const loadModule = createDistModuleLoader("views/eciperay/SectionMutedText", (mod) => ({
  SectionMutedText: mod.SectionMutedText as (props: {
    loading: boolean;
    text: string;
  }) => MutedElement,
}));

void test("SectionMutedText stays off its per-component view subpath but loads as its own module", async () => {
  const dist = await loadInternalDist();
  assert.equal(dist.SectionMutedText, undefined, "internal helper — no barrel export");
  const { SectionMutedText } = await loadModule();
  assert.equal(typeof SectionMutedText, "function", "the built module carries the helper");
});

void test("not loading: the copy renders as muted text", async () => {
  const { SectionMutedText } = await loadModule();
  const dist = await loadInternalDist();
  const element = SectionMutedText({ loading: false, text: "Export a copy of your recipes." });
  assert.equal(element.type, dist.Text, "the copy renders through the DS Text");
  assert.equal(element.props.variant, "muted", "the intro takes the muted treatment");
  assert.equal(element.props.children, "Export a copy of your recipes.", "the copy renders verbatim");
});

void test("loading: a two-line medium bone replaces the copy", async () => {
  const { SectionMutedText } = await loadModule();
  const dist = await loadInternalDist();
  const element = SectionMutedText({ loading: true, text: "Export a copy of your recipes." });
  assert.equal(element.type, dist.TextSkeleton, "the loading state is a text skeleton");
  assert.equal(element.props.size, "md", "the bone matches the intro's size");
  assert.equal(element.props.lines, 2, "two lines — the intro wraps to two at section width");
  assert.equal(element.props.children, undefined, "no copy renders while loading");
});
