/* eslint-disable test-colocation/exact-base-name -- multi-module contract test: it pins the surviving public chrome components (BrandLink and BigFooter) in this directory together, so no single sibling module is its subject; colocated in src/widgets with the components it covers per Stephen's 2026-12-05 ruling on PR #1059 — aggregate tests live beside the subjects they cover, not in a shared test/ bucket */
/**
 * Contract test for the surviving public chrome components
 * (spudly/design-system#119, trimmed by #473): BrandLink and
 * BigFooter — the pieces the public pages still compose after
 * #473 retired PublicFrameLayout, PublicFrameHeader, and the
 * PublicPageFrame page (LegalDocumentPage now renders its
 * header row directly from BrandLink + TextLink, and every
 * public page renders BigFooter through BigFooterShell).
 *
 * The pins hold the chrome's design where it now lives: the
 * wordmark's brand treatment on a real anchor (BrandLink takes
 * an href, never a press callback — Stephen's ruling on PR
 * #311), and the footer's caller-data treatments.
 */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReactNode } from "react";

import { readCode } from "../../test/sourceRead.js";
import { bigFooterTestData } from "../../test/bigFooterFixtures.js";
import { loadInternalDist } from "../../test/internalDist.js";
import { loadSsrCore, renderSsr } from "../../test/ssrRuntime.js";

const brandLink = readCode("src/widgets/actions/BrandLink.tsx");
const footer = readCode("src/widgets/content/BigFooter.tsx");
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
void test("BigFooter is the public pages' footer (#410)", () => {
  // BigFooter covers every page-frame use (every page renders it
  // through BigFooterShell), and it stays unexported from the
  // package root.
  assert.match(
    footer,
    /backgroundColor="\$footerBackground"/,
    "the footer band (#465, #857 token)",
  );
  assert.match(footer, /<Row wrap/, "the columns wrap — the mobile collapse");
  assert.match(footer, /export type BigFooterData = \{/);
  assert.match(footer, /columns: BigFooterColumn\[\];/);
  assert.match(footer, /storeLinks: BigFooterStoreLink\[\];/);
  assert.match(footer, /socialLinks: BigFooterSocialLink\[\];/);
  assert.match(footer, /column\.links\.map\(\(link\) =>/, "column links render from caller data");
  assert.ok(
    !footer.includes("onPrivacyPress"),
    "no press callbacks survive on links (Stephen's ruling)",
  );
});
type BrandLinkComponent = import("react").ComponentType<{ label: string; href: string }>;
type BigFooterDataLike = {
  brand: { label: string; href: string };
  columns: { title: string; links: { label: string; href: string }[] }[];
  storeLinks: never[];
  socialLinks: never[];
};
type BigFooterComponent = import("react").ComponentType<{ footer: BigFooterDataLike }>;
type ProviderComponent = import("react").ComponentType<{
  config?: unknown;
  defaultTheme?: string;
  children?: ReactNode;
}>;
type Runtime = {
  React: (typeof import("react"))["default"];
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: ProviderComponent;
  createTamaguiConfig: (theme: unknown) => unknown;
  baseTheme: unknown;
  BrandLink: BrandLinkComponent;
  BigFooter: BigFooterComponent;
};
let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const { React, renderToString, TamaguiProvider, dist } = await loadSsrCore();
    const { BigFooter }: Record<string, unknown> =
      (await import("../../dist/widgets/content/BigFooter.js")) as Record<string, unknown>;
    return {
      React,
      renderToString,
      TamaguiProvider: TamaguiProvider as ProviderComponent,
      createTamaguiConfig: dist.createTamaguiConfig as Runtime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      BrandLink: dist.BrandLink as BrandLinkComponent,
      BigFooter: BigFooter as BigFooterComponent,
    };
  })();
  return runtimePromise;
}
async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { stripStyle: true });
}
void test("SSR: BrandLink renders as a real anchor carrying the given href", async () => {
  const { BrandLink } = await loadRuntime();
  const html = await renderToHtml(<BrandLink label="Eciperay" href="/" />);
  assert.ok(/<a [^>]*href="\//.test(html), "the wordmark is an anchor carrying the href");
  assert.ok(html.includes("Eciperay"), "the wordmark label renders");
  assert.ok(!html.includes("<button"), "the wordmark must not render as a button");
});
void test("SSR: BigFooter renders exactly the caller's links, in order", async () => {
  const { BigFooter } = await loadRuntime();
  const html = await renderToHtml(
    <BigFooter
      footer={{
        ...bigFooterTestData,
        columns: [
          {
            title: "Legal",
            links: [
              { label: "Privacy Policy", href: "/privacy" },
              { label: "Terms of Service", href: "/terms" },
              { label: "Cookies", href: "/cookies" },
            ],
          },
        ],
        storeLinks: [],
        socialLinks: [],
      }}
    />,
  );
  for (const [label, href] of [
    ["Privacy Policy", "/privacy"],
    ["Terms of Service", "/terms"],
    ["Cookies", "/cookies"],
  ]) {
    assert.ok(html.includes(label), `the caller's ${label} link renders`);
    assert.ok(new RegExp(`<a [^>]*href="${href}"`).test(html), `${label} is an anchor to ${href}`);
  }
  assert.ok(
    html.indexOf("Privacy Policy") < html.indexOf("Terms of Service") &&
      html.indexOf("Terms of Service") < html.indexOf("Cookies"),
    "the links render in the caller's order",
  );
});
