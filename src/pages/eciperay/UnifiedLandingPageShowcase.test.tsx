/**
 * Tests for UnifiedLandingPageShowcase (#1032 tranche 9):
 * one feature's showcase — its photo renders beside its
 * copy at desktop widths (the wide-viewport stub), on the
 * side the section assigned unless the feature's own
 * `imageSide` wins; the pitch is description plus the
 * optional detail; the CTA is a primary button link; and
 * the examples / comparison blocks render only when the
 * feature carries them. The composed page's test pins
 * showcases in page context; these pin the showcase
 * module's own prop contract.
 */
import "../../../test/registerReactNativeWideStub.js";
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  createDistModuleLoader,
  renderToHtml,
  type WidgetComponent as TestComponent,
} from "../../../test/contentFormWidgetsSsr.js";

import type { UnifiedLandingPageFeature } from "./UnifiedLandingPageTypes.js";

const loadShowcase = createDistModuleLoader("pages/eciperay/UnifiedLandingPageShowcase", (mod) => ({
  UnifiedLandingPageShowcase: mod.UnifiedLandingPageShowcase as TestComponent,
}));

const fullFeature: UnifiedLandingPageFeature = {
  title: "Showcase Title Sentinel",
  description: "Showcase description sentinel.",
  detail: "Showcase detail sentinel.",
  imageUrl: "https://example.com/showcase-sentinel.jpg",
  imageAlt: "Showcase photo sentinel",
  href: "/showcase-sentinel",
  ctaLabel: "Try Showcase Sentinel",
  examplesTitle: "Showcase Examples Sentinel",
  examples: [
    {
      label: "Example Label Sentinel",
      prompt: "Example Prompt Sentinel",
      result: "Example Result Sentinel",
    },
  ],
  comparison: {
    toggleLabel: "Comparison Toggle Sentinel",
    beforeLabel: "Before Label Sentinel",
    beforeText: "Before Text Sentinel",
    afterLabel: "After Label Sentinel",
    afterText: "After Text Sentinel",
  },
};

void test("UnifiedLandingPageShowcase is exported from its built module", async () => {
  const { UnifiedLandingPageShowcase } = await loadShowcase();
  assert.equal(typeof UnifiedLandingPageShowcase, "function", "the showcase must be exported");
});

void describe("UnifiedLandingPageShowcase SSR", () => {
  void test("a full feature renders photo, full pitch, CTA link, examples, and the comparison's before side", async () => {
    const { UnifiedLandingPageShowcase } = await loadShowcase();
    const html = await renderToHtml(
      <UnifiedLandingPageShowcase feature={fullFeature} imageSide="left" />,
    );
    assert.ok(html.includes("https://example.com/showcase-sentinel.jpg"), "the photo renders");
    assert.ok(html.includes("Showcase Title Sentinel"), "the title renders");
    assert.ok(html.includes("Showcase description sentinel."), "the pitch renders");
    assert.ok(html.includes("Showcase detail sentinel."), "the second pitch paragraph renders");
    assert.ok(html.includes('href="/showcase-sentinel"'), "the CTA links to the feature's href");
    assert.ok(html.includes("Try Showcase Sentinel"), "the CTA label renders");
    assert.ok(html.includes("Showcase Examples Sentinel"), "the examples block renders");
    assert.ok(html.includes("Example Prompt Sentinel"), "the first example renders");
    assert.ok(html.includes("Before Text Sentinel"), "the comparison shows its before side");
    assert.ok(!html.includes("After Text Sentinel"), "the after side waits for the toggle");
  });

  void test("the assigned side orders photo and copy; the feature's own imageSide wins", async () => {
    const { UnifiedLandingPageShowcase } = await loadShowcase();
    const photo = "https://example.com/showcase-sentinel.jpg";
    const left = await renderToHtml(
      <UnifiedLandingPageShowcase feature={fullFeature} imageSide="left" />,
    );
    assert.ok(left.indexOf(photo) < left.indexOf("Showcase Title Sentinel"), "left: photo first");
    const right = await renderToHtml(
      <UnifiedLandingPageShowcase feature={fullFeature} imageSide="right" />,
    );
    assert.ok(right.indexOf("Showcase Title Sentinel") < right.indexOf(photo), "right: copy first");
    const overridden = await renderToHtml(
      <UnifiedLandingPageShowcase
        feature={{ ...fullFeature, imageSide: "right" }}
        imageSide="left"
      />,
    );
    assert.ok(
      overridden.indexOf("Showcase Title Sentinel") < overridden.indexOf(photo),
      "the feature's own imageSide overrides the assigned side",
    );
  });

  void test("a feature without a photo renders its copy with no image", async () => {
    const { UnifiedLandingPageShowcase } = await loadShowcase();
    const { imageUrl, imageAlt, ...photoless } = fullFeature;
    assert.ok(imageUrl && imageAlt, "the full feature carries its photo and alt text");
    const html = await renderToHtml(<UnifiedLandingPageShowcase feature={photoless} />);
    assert.ok(html.includes("Showcase Title Sentinel"), "the copy still renders");
    assert.ok(html.includes('href="/showcase-sentinel"'), "the CTA still renders");
    assert.ok(!html.includes("showcase-sentinel.jpg"), "no photo renders without an imageUrl");
  });

  void test("optional blocks stay out when the feature does not carry them", async () => {
    const { UnifiedLandingPageShowcase } = await loadShowcase();
    const minimal: UnifiedLandingPageFeature = {
      title: "Minimal Feature Sentinel",
      description: "Minimal description sentinel.",
      href: "/minimal-sentinel",
      ctaLabel: "Try Minimal",
    };
    const html = await renderToHtml(<UnifiedLandingPageShowcase feature={minimal} />);
    assert.ok(html.includes("Minimal Feature Sentinel"), "the minimal feature renders");
    assert.ok(!html.includes("Showcase detail sentinel."), "no detail paragraph is invented");
    assert.ok(!html.includes("Example Prompt Sentinel"), "no examples block renders");
    assert.ok(!html.includes("Before Text Sentinel"), "no comparison renders");
  });
});
