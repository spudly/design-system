/**
 * Tests for unifiedLandingFeaturesB (#1032 tranche 9): part 2
 * of the unified landing feature showcases (#1002) — Cook mode
 * and the MCP assistant connection, in render order. Both must
 * satisfy the same UnifiedLandingPageFeature contract as part
 * 1 (full pitch, photo, href entry point, complete examples)
 * while carrying no before/after comparison — that device
 * belongs to Tweak alone.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";

type Feature = {
  title: string;
  description: string;
  detail?: string;
  imageUrl?: string | null;
  imageAlt?: string;
  href: string;
  ctaLabel: string;
  examplesTitle?: string;
  examples?: { label: string; prompt: string; result?: string }[];
  comparison?: unknown;
};

const { unifiedLandingFeaturesB } =
  (await import("../../../dist/pages/shared/unifiedLandingFeaturesBFixture.js")) as {
    unifiedLandingFeaturesB: Feature[];
  };

void test("part 2 is Cook mode then Connect your assistant, with distinct destinations", () => {
  assert.equal(unifiedLandingFeaturesB.length, 2, "part 2 completes the five showcases");
  assert.deepEqual(
    unifiedLandingFeaturesB.map((feature) => [feature.title, feature.href, feature.ctaLabel]),
    [
      ["Cook mode", "/cook-mode", "See cook mode"],
      ["Connect your assistant", "/mcp", "Explore the MCP server"],
    ],
  );
});

void test("both part-2 features carry the photo, the two-paragraph pitch, and alt text", () => {
  const altTexts = new Set<string>();
  for (const feature of unifiedLandingFeaturesB) {
    assert.ok(feature.description.length > 50, `${feature.title} description is a full pitch`);
    assert.ok((feature.detail ?? "").length > 50, `${feature.title} detail paragraph is present`);
    const { imageUrl } = feature;
    assert.equal(typeof imageUrl, "string");
    assert.ok(imageUrl, `${feature.title} photo URL is present`);
    assert.ok(
      (feature.imageAlt ?? "").length > 0,
      `${feature.title} photo is named by its alt text`,
    );
    altTexts.add(feature.imageAlt ?? "");
    assert.equal(feature.comparison, undefined, `${feature.title} renders no comparison switch`);
  }
  // Photo distinctness cannot be read off the built values: the test
  // harness redirects every .jpg import to the same story-image stub,
  // so both imageUrls arrive identical here. Distinctness is pinned
  // where it is observable — the fixture source wires a different
  // story image to each feature (asserted below) — and the two
  // features' alt texts, which do survive the build, differ.
  assert.equal(altTexts.size, 2, "the two showcases describe different photographs");
  const source = readCode("src/pages/shared/unifiedLandingFeaturesBFixture.ts");
  assert.match(
    source,
    /imageUrl: storyImageLandingCookMode/,
    "Cook mode carries the cook-mode photograph",
  );
  assert.match(
    source,
    /imageUrl: storyImageLandingMcp/,
    "Connect your assistant carries the MCP photograph",
  );
});

void test("the MCP examples are spoken assistant prompts; the Cook mode examples are step prompts", () => {
  const [cookMode, mcp] = unifiedLandingFeaturesB;
  assert.ok(cookMode && mcp);
  assert.equal(cookMode.examplesTitle, "Made for messy hands");
  assert.equal(mcp.examplesTitle, "Ask your assistant");
  for (const example of mcp.examples ?? []) {
    assert.match(example.prompt, /^Hey assistant,/, "MCP prompts are addressed to the assistant");
    assert.ok((example.result ?? "").length > 0, "each MCP prompt reports its result");
  }
  assert.equal((cookMode.examples ?? []).length, 2, "Cook mode shows its step and timer examples");
  for (const example of cookMode.examples ?? []) {
    assert.ok(
      example.label.length > 0 && example.prompt.length > 0,
      "cook examples are complete slides",
    );
  }
});
