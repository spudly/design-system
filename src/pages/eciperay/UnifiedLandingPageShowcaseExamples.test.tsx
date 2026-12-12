/**
 * Tests for UnifiedLandingPageShowcaseExamples (#1032
 * tranche 9): the thin wrapper over the examples carousel —
 * an empty example list renders nothing at all, a supplied
 * title renders as the block's heading and names the
 * carousel, and without a title the carousel falls back to
 * the owning feature's title as its accessible name. The
 * carousel's own slide behavior is pinned in its module's
 * test; these pin the wrapper's branching.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { findAllByType } from "../../../test/elementTree.js";
import {
  createDistModuleLoader,
  renderToHtml,
  type WidgetComponent as TestComponent,
} from "../../../test/contentFormWidgetsSsr.js";

import type { UnifiedLandingPageFeatureExample } from "./UnifiedLandingPageTypes.js";

type ExamplesProps = {
  title?: string;
  featureTitle: string;
  examples: UnifiedLandingPageFeatureExample[];
};
type ExamplesComponent = (
  props: ExamplesProps,
) => { type: unknown; props: Record<string, unknown> } | null;

const loadExamples = createDistModuleLoader(
  "pages/eciperay/UnifiedLandingPageShowcaseExamples",
  (mod) => ({
    UnifiedLandingPageShowcaseExamples: mod.UnifiedLandingPageShowcaseExamples as ExamplesComponent,
  }),
);

const loadCarousel = createDistModuleLoader(
  "pages/eciperay/UnifiedLandingPageExamplesCarousel",
  (mod) => ({
    UnifiedLandingPageExamplesCarousel: mod.UnifiedLandingPageExamplesCarousel as TestComponent,
  }),
);

const examplesFixture: UnifiedLandingPageFeatureExample[] = [
  { label: "First Label Sentinel", prompt: "First Prompt Sentinel", result: "First Result Sentinel" },
  { label: "Second Label Sentinel", prompt: "Second Prompt Sentinel" },
];

void test("UnifiedLandingPageShowcaseExamples is exported from its built module", async () => {
  const { UnifiedLandingPageShowcaseExamples } = await loadExamples();
  assert.equal(
    typeof UnifiedLandingPageShowcaseExamples,
    "function",
    "the showcase examples block must be exported",
  );
});

void describe("UnifiedLandingPageShowcaseExamples", () => {
  void test("an empty example list renders nothing", async () => {
    const { UnifiedLandingPageShowcaseExamples } = await loadExamples();
    const tree = UnifiedLandingPageShowcaseExamples({
      title: "Unused Title Sentinel",
      featureTitle: "Feature Sentinel",
      examples: [],
    });
    assert.equal(tree, null, "no examples, no block — not even the heading");
  });

  void test("the carousel's label is the title when given, else the feature title", async () => {
    const { UnifiedLandingPageShowcaseExamples } = await loadExamples();
    const { UnifiedLandingPageExamplesCarousel } = await loadCarousel();
    const titled = UnifiedLandingPageShowcaseExamples({
      title: "Examples Heading Sentinel",
      featureTitle: "Feature Sentinel",
      examples: examplesFixture,
    });
    assert.ok(titled, "a non-empty list renders the block");
    const titledCarousels = findAllByType(titled, UnifiedLandingPageExamplesCarousel);
    assert.equal(titledCarousels.length, 1, "the examples render through the one carousel");
    assert.equal(titledCarousels[0].props.label, "Examples Heading Sentinel");
    assert.equal(titledCarousels[0].props.examples, examplesFixture, "the examples cross unchanged");
    const untitled = UnifiedLandingPageShowcaseExamples({
      featureTitle: "Feature Sentinel",
      examples: examplesFixture,
    });
    assert.ok(untitled, "a non-empty list renders the block without a title too");
    const untitledCarousels = findAllByType(untitled, UnifiedLandingPageExamplesCarousel);
    assert.equal(
      untitledCarousels[0].props.label,
      "Feature Sentinel",
      "the feature title names the carousel when there is no examples title",
    );
  });

  void test("SSR: the heading renders only with a title; the first example shows either way", async () => {
    const { UnifiedLandingPageShowcaseExamples } = await loadExamples();
    const Block = UnifiedLandingPageShowcaseExamples as unknown as TestComponent;
    const titled = await renderToHtml(
      <Block
        title="Examples Heading Sentinel"
        featureTitle="Feature Sentinel"
        examples={examplesFixture}
      />,
    );
    assert.ok(titled.includes("Examples Heading Sentinel"), "the heading renders");
    assert.ok(titled.includes("First Prompt Sentinel"), "the first example renders");
    const untitled = await renderToHtml(
      <Block featureTitle="Feature Sentinel" examples={examplesFixture} />,
    );
    assert.ok(!untitled.includes("Examples Heading Sentinel"), "no heading without a title");
    assert.ok(untitled.includes("First Prompt Sentinel"), "the examples still render");
  });
});
