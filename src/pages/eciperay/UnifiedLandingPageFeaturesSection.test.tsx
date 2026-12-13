/**
 * Tests for UnifiedLandingPageFeaturesSection (#1032
 * tranche 9): the features section's own contract — the
 * features title renders above one UnifiedLandingPageShowcase
 * per feature, in array order, keyed by feature title, with
 * the image side alternating left/right down the page (the
 * showcase itself lets a feature's own `imageSide` win —
 * pinned in the showcase's test). The composed page's test
 * pins the showcases inside the page; these pin the section
 * module's mapping.
 */
import "../../../test/registerReactNativeWideStub.js";
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { findAllByType } from "../../../test/elementTree.js";
import {
  createDistModuleLoader,
  renderToHtml,
  type WidgetComponent as TestComponent,
} from "../../../test/contentFormWidgetsSsr.js";

import type { UnifiedLandingPageFeature } from "./UnifiedLandingPageTypes.js";

type FeaturesProps = { featuresTitle: string; features: UnifiedLandingPageFeature[] };
type FeaturesComponent = (props: FeaturesProps) => { type: unknown; props: Record<string, unknown> };

const loadFeatures = createDistModuleLoader(
  "pages/eciperay/UnifiedLandingPageFeaturesSection",
  (mod) => ({
    UnifiedLandingPageFeaturesSection: mod.UnifiedLandingPageFeaturesSection as FeaturesComponent,
  }),
);

const loadShowcase = createDistModuleLoader("pages/eciperay/UnifiedLandingPageShowcase", (mod) => ({
  UnifiedLandingPageShowcase: mod.UnifiedLandingPageShowcase as TestComponent,
}));

function feature(title: string): UnifiedLandingPageFeature {
  return {
    title,
    description: `${title} description sentinel.`,
    href: `/${title.toLowerCase().replaceAll(" ", "-")}`,
    ctaLabel: `Try ${title}`,
  };
}

const featuresFixture = [
  feature("First Feature Sentinel"),
  feature("Second Feature Sentinel"),
  feature("Third Feature Sentinel"),
];

void test("UnifiedLandingPageFeaturesSection is exported from its built module", async () => {
  const { UnifiedLandingPageFeaturesSection } = await loadFeatures();
  assert.equal(
    typeof UnifiedLandingPageFeaturesSection,
    "function",
    "the features section must be exported",
  );
});

void describe("UnifiedLandingPageFeaturesSection", () => {
  void test("one showcase per feature, in array order, sides alternating from left", async () => {
    const { UnifiedLandingPageFeaturesSection } = await loadFeatures();
    const { UnifiedLandingPageShowcase } = await loadShowcase();
    const tree = UnifiedLandingPageFeaturesSection({
      featuresTitle: "Features Title Sentinel",
      features: featuresFixture,
    });
    const showcases = findAllByType(tree, UnifiedLandingPageShowcase);
    assert.equal(showcases.length, 3, "one showcase per feature");
    assert.deepEqual(
      showcases.map((showcase) => (showcase.props.feature as UnifiedLandingPageFeature).title),
      ["First Feature Sentinel", "Second Feature Sentinel", "Third Feature Sentinel"],
      "showcases keep the array order",
    );
    assert.deepEqual(
      showcases.map((showcase) => showcase.props.imageSide),
      ["left", "right", "left"],
      "image sides alternate down the page, starting left",
    );
    assert.equal(showcases[0].props.feature, featuresFixture[0], "the feature crosses unchanged");
  });

  void test("an empty features array renders no showcases", async () => {
    const { UnifiedLandingPageFeaturesSection } = await loadFeatures();
    const { UnifiedLandingPageShowcase } = await loadShowcase();
    const tree = UnifiedLandingPageFeaturesSection({
      featuresTitle: "Features Title Sentinel",
      features: [],
    });
    assert.equal(findAllByType(tree, UnifiedLandingPageShowcase).length, 0);
  });

  void test("SSR: the title renders and the showcases follow it in array order", async () => {
    const { UnifiedLandingPageFeaturesSection } = await loadFeatures();
    const Section = UnifiedLandingPageFeaturesSection as unknown as TestComponent;
    const html = await renderToHtml(
      <Section featuresTitle="Features Title Sentinel" features={featuresFixture} />,
    );
    const markers = [
      "Features Title Sentinel",
      "First Feature Sentinel",
      "Second Feature Sentinel",
      "Third Feature Sentinel",
    ];
    const positions = markers.map((marker) => html.indexOf(marker));
    assert.ok(positions.every((at) => at !== -1), "the title and every feature render");
    assert.deepEqual(
      positions,
      [...positions].sort((a, b) => a - b),
      "the title leads and the features render in array order",
    );
  });
});
