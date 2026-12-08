/** Per-module tests split from brandMark.test.tsx (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as brandMark from "../../../test/brandMarkShared.js";
import { loadInternalDist } from "../../../test/internalDist.js";
import * as publicFrameComponents from "../../../test/publicFrameComponentsShared.js";

void test("BrandLink renders the named mark and keeps the label as its accessible name (#726)", () => {
  const { brandLink } = brandMark;
  assert.match(brandLink, /mark\?: BrandMarkName;/, "the mark crosses as optional data");
  assert.match(
    brandLink,
    /<BrandMark mark=\{mark\} size=\{28\} \/>/,
    "the DS renders its own mark",
  );
  assert.match(
    brandLink,
    /accessibilityLabel: label/,
    "the anchor's accessible name stays the brand label",
  );
  assert.match(brandLink, /accessibilityRole: "link"/);
  assert.match(brandLink, /href=\{href\}/, "the marked form is still a real link with an href");
  assert.match(
    brandLink,
    /<LinkOverlay href=\{href\} accessibilityRole="link" accessibilityLabel=\{label\} \/>/,
    "the native marked form carries the href and the label on its one accessibility stop",
  );
  assert.ok(
    !brandLink.includes("onPress"),
    "a component named *Link carrying the link role is a real link — no press callback (Stephen's ruling, PR #311)",
  );
});

void test("the header brand path forwards the mark as data (#726)", () => {
  const { topBar, shellPage } = brandMark;
  assert.match(topBar, /mark\?: BrandMarkName;/, "AppTopBar's brand identity names the mark");
  assert.match(topBar, /\{ mark: brand\.mark \}/, "AppTopBar forwards the mark to BrandLink");
  assert.match(
    shellPage,
    /brand\?: \{ label: string; href: string; mark\?: BrandMarkName \};/,
    "AppShellPage's brand identity names the mark",
  );
});

void test("BigFooter's brand block takes the same mark treatment (#726)", () => {
  const { footer } = brandMark;
  assert.match(footer, /mark\?: BrandMarkName;/, "the footer brand identity names the mark");
  assert.match(footer, /brand\.mark === undefined/, "the footer renders the mark only when named");
  assert.match(footer, /<BrandMark mark=\{brand\.mark\} size=\{40\} \/>/);
  assert.match(
    footer,
    /accessibilityLabel: brand\.label/,
    "the footer's brand name stays its label",
  );
});

void test("SSR: the marked BrandLink is still a real anchor home, named by its label (#726)", async () => {
  const { loadRuntime, renderToHtml } = brandMark;
  const { BrandLink } = await loadRuntime();
  const html = await renderToHtml(<BrandLink label="Eciperay" href="/" mark="eciperay" />);
  assert.match(html, /<a [^>]*href="\//, "the marked wordmark is an anchor carrying the href");
  assert.ok(html.includes("Eciperay"), "the wordmark label renders beside the mark");
  assert.ok(!html.includes("<button"), "the marked wordmark must not render as a button");
});

void test("SSR: a brand with no mark renders its wordmark alone (#726)", async () => {
  const { loadRuntime, renderToHtml } = brandMark;
  const { BrandLink } = await loadRuntime();
  const html = await renderToHtml(<BrandLink label="Memorize" href="/" />);
  assert.match(html, /<a [^>]*href="\//, "the wordmark is an anchor carrying the href");
  assert.ok(html.includes("Memorize"), "the wordmark label renders");
});

void test("BrandLink is exported from the built internal components barrel", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  assert.equal(
    typeof dist.BrandLink,
    "function",
    "BrandLink must be exported from the internal components barrel",
  );
  // #473: the retired frame components are gone from the barrel.
  for (const name of [
    "DocumentHeader",
    "DocumentFooter",
    "PublicFrameLayout",
    "PublicFrameHeader",
    "COLUMN_MAX_WIDTH",
  ]) {
    assert.equal(dist[name], undefined, `${name} must no longer be exported (#473)`);
  }
});

void test("BrandLink is a real anchor carrying the href, in the wordmark treatment", () => {
  const { brandLink } = publicFrameComponents;
  assert.match(brandLink, /fontSize: tokens\.typography\.fontSize\.lg/);
  assert.match(brandLink, /fontWeight: tokens\.typography\.fontWeight\.semibold/);
  assert.match(brandLink, /color: "\$primary"/);
  assert.match(brandLink, /textDecorationLine: "none"/, "the wordmark carries no underline");
  assert.match(brandLink, /styled\(Anchor/, "the wordmark renders through an Anchor frame");
  assert.match(brandLink, /href=\{href\}/, "the anchor carries the given href");
  assert.match(brandLink, /accessibilityRole: "link"/);
  assert.match(brandLink, /accessibilityLabel: label/);
  assert.match(brandLink, /label: string;/, "the wordmark text is caller content");
  assert.match(brandLink, /href: string;/, "the brand destination crosses as an href");
  assert.ok(
    !brandLink.includes("onPress"),
    "a component named *Link carrying the link role is a real link — no press callback (Stephen's ruling, PR #311)",
  );
});

void test("SSR: BrandLink renders as a real anchor carrying the given href", async () => {
  const { loadRuntime, renderToHtml } = publicFrameComponents;
  const { BrandLink } = await loadRuntime();
  const html = await renderToHtml(<BrandLink label="Eciperay" href="/" />);
  assert.ok(/<a [^>]*href="\//.test(html), "the wordmark is an anchor carrying the href");
  assert.ok(html.includes("Eciperay"), "the wordmark label renders");
  assert.ok(!html.includes("<button"), "the wordmark must not render as a button");
});
