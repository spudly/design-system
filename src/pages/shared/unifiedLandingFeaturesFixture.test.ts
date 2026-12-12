/**
 * Tests for unifiedLandingFeaturesFixture (#1032 tranche 9):
 * the combined feature showcases (#1002) both landing variants
 * render — the section title plus ONE features array composed
 * as part 1 followed by part 2, element for element, so the
 * showcases render in the approved order (Tweak, Import, Meal
 * planning, Cook mode, MCP) with no feature dropped,
 * duplicated, or re-copied.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

const combinedModule =
  (await import("../../../dist/pages/shared/unifiedLandingFeaturesFixture.js")) as {
    unifiedLandingFeaturesFixture: { featuresTitle: string; features: { title: string }[] };
  };
const aModule = (await import("../../../dist/pages/shared/unifiedLandingFeaturesAFixture.js")) as {
  unifiedLandingFeaturesA: { title: string }[];
};
const bModule = (await import("../../../dist/pages/shared/unifiedLandingFeaturesBFixture.js")) as {
  unifiedLandingFeaturesB: { title: string }[];
};

const { unifiedLandingFeaturesFixture } = combinedModule;
const partA = aModule.unifiedLandingFeaturesA;
const partB = bModule.unifiedLandingFeaturesB;

void test("the combined fixture carries the section title the page renders", () => {
  assert.equal(unifiedLandingFeaturesFixture.featuresTitle, "Everything you need to cook");
});

void test("the combined array is part 1 followed by part 2, by reference", () => {
  const { features } = unifiedLandingFeaturesFixture;
  assert.equal(features.length, partA.length + partB.length, "no showcase is dropped or added");
  for (const [index, feature] of partA.entries()) {
    assert.equal(features[index], feature, `slot ${index} is part 1's own object`);
  }
  for (const [index, feature] of partB.entries()) {
    assert.equal(
      features[partA.length + index],
      feature,
      `slot ${partA.length + index} is part 2's own object`,
    );
  }
});

void test("the render order is the five approved showcases with unique titles", () => {
  const titles = unifiedLandingFeaturesFixture.features.map((feature) => feature.title);
  assert.deepEqual(titles, [
    "Tweak",
    "Import from anywhere",
    "Meal planning",
    "Cook mode",
    "Connect your assistant",
  ]);
  assert.equal(new Set(titles).size, titles.length, "no showcase renders twice");
});
