/**
 * Tests for unifiedLandingFeaturesA (#1032 tranche 9): part 1
 * of the unified landing feature showcases (#1002) — Tweak,
 * Import, and Meal planning, in render order. Every feature
 * must carry the full UnifiedLandingPageFeature contract the
 * showcase section renders: pitch + detail, a photo with alt
 * text, a real href entry point with a CTA label, and usage
 * examples with label/prompt/result; Tweak alone carries the
 * before/after comparison.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

type FeatureExample = { label: string; prompt: string; result?: string };
type Feature = {
  title: string;
  description: string;
  detail?: string;
  imageUrl?: string | null;
  imageAlt?: string;
  href: string;
  ctaLabel: string;
  examplesTitle?: string;
  examples?: FeatureExample[];
  comparison?: Record<string, string>;
};

const { unifiedLandingFeaturesA } = (await import(
  "../../../dist/pages/shared/unifiedLandingFeaturesAFixture.js"
)) as { unifiedLandingFeaturesA: Feature[] };

void test("part 1 is the Tweak, Import, and Meal planning showcases, in order", () => {
  assert.deepEqual(
    unifiedLandingFeaturesA.map((feature) => feature.title),
    ["Tweak", "Import from anywhere", "Meal planning"],
  );
  assert.deepEqual(
    unifiedLandingFeaturesA.map((feature) => feature.href),
    ["/ai-tweak", "/import", "/meal-plans"],
    "each showcase's entry point is its own destination",
  );
});

void test("every part-1 feature carries the full showcase pitch: copy, photo, and CTA", () => {
  for (const feature of unifiedLandingFeaturesA) {
    assert.ok(feature.description.length > 50, `${feature.title} description is a pitch, not a one-liner`);
    assert.ok((feature.detail ?? "").length > 50, `${feature.title} carries its second pitch paragraph`);
    assert.equal(typeof feature.imageUrl, "string", `${feature.title} is photo-forward`);
    assert.ok((feature.imageUrl ?? "").length > 0, `${feature.title} photo is present`);
    assert.ok((feature.imageAlt ?? "").length > 0, `${feature.title} photo carries alt text`);
    assert.ok(feature.ctaLabel.length > 0, `${feature.title} CTA is labelled`);
  }
});

void test("every part-1 feature's examples are complete carousel slides under a heading", () => {
  for (const feature of unifiedLandingFeaturesA) {
    assert.ok((feature.examplesTitle ?? "").length > 0, `${feature.title} names its examples`);
    assert.ok((feature.examples ?? []).length >= 2, `${feature.title} shows more than one example`);
    for (const example of feature.examples ?? []) {
      assert.ok(example.label.length > 0, "the slide is labelled");
      assert.ok(example.prompt.length > 0, "the slide carries the user's words");
      assert.ok((example.result ?? "").length > 0, "the slide carries the reported result");
    }
  }
});

void test("only Tweak carries a comparison, and it is complete on both sides", () => {
  const [tweak, ...rest] = unifiedLandingFeaturesA;
  assert.ok(tweak);
  const comparison = tweak.comparison ?? {};
  for (const key of ["toggleLabel", "beforeLabel", "beforeText", "afterLabel", "afterText"]) {
    assert.ok((comparison[key] ?? "").length > 0, `the comparison's ${key} is present`);
  }
  assert.notEqual(comparison.beforeText, comparison.afterText, "the tweak visibly changes the recipe");
  for (const feature of rest) {
    assert.equal(feature.comparison, undefined, `${feature.title} has no before/after comparison`);
  }
});
