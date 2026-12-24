/* eslint-disable max-lines -- one contract suite per page; its cases share fixtures and helpers and read as a single spec (#902 T4) */
/**
 * Contract test for UnifiedLandingPage (spudly/design-system#1002,
 * companion to eciperay#832). Stephen approved the unified
 * landing direction and all three leans on 2026-12-03:
 *
 * 1. ONE page, auth-variant lead (the RecipesPage pattern):
 *    guest renders the hero + sign-in/sign-up CTAs as real
 *    links; signed-in renders the personalized lead — today's
 *    meal plan (plan title + entries) and recent recipes
 *    through the shared RecipeRow with the HomePage cook-log
 *    form contract — and NOT the guest hero.
 * 2. Shared recipe rail: public recipe cards data-shaped like
 *    PublicRecipeDiscoveryItem (id, slug, title, imageUrl,
 *    communityRating, authorDisplayName) render through
 *    DiscoveryCard in the host's server order, with the
 *    (the #1205 tile renders title only — no author/rating line).
 * 3. Shared feature showcases: the features arrive as ONE
 *    array prop and render in array order (Stephen's
 *    2026-12-04 review of #1006 — no per-feature props),
 *    each with a real entry point (href) rendered as a
 *    primary-button link. Rework (Stephen, 2026-12-04): the
 *    showcases are photo-forward marketing sections, not a
 *    button list — each renders its photo beside its copy
 *    (sides alternate down the page unless a feature sets
 *    its own `imageSide`), its full pitch (description +
 *    detail), its usage examples through the showcase
 *    carousel (the first example shown; the others' prompts
 *    do not render until their slide is reached), and its
 *    before/after comparison
 *    through the DS Switch (before shown until toggled).
 * 4. Banners/footer keep the LandingPage conventions (#879):
 *    banner data crosses unchanged; absent data renders none.
 *
 * Runtime checks follow the LandingPage.test.tsx pattern: the
 * page is called directly, its element tree inspected, and it
 * is SSR-rendered with sentinel props; the built per-component page module
 * pins the export.
 */
import "../../../test/registerReactNativeWideStub.js";
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReactNode } from "react";

import { readRepoFile } from "../../../test/sourceRead.js";
import { loadSsrCore, renderSsr } from "../../../test/ssrRuntime.js";

type TestElement = { type: unknown; props: Record<string, unknown> };
type TestComponent = (props: Record<string, unknown>) => TestElement;

function findAllByType(node: unknown, type: unknown, out: TestElement[] = []): TestElement[] {
  if (node === null || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    for (const child of node) findAllByType(child, type, out);
    return out;
  }
  const element = node as TestElement;
  if (element.type === type) out.push(element);
  findAllByType(element.props.children, type, out);
  return out;
}

let runtimePromise: Promise<Record<string, TestComponent>> | undefined;
function loadRuntime(): Promise<Record<string, TestComponent>> {
  runtimePromise ??= (async () => {
    await loadSsrCore();
    const pageModule = (await import(
      "../../../dist/pages/eciperay/UnifiedLandingPage.js"
    )) as Record<string, unknown>;
    const footerModule = (await import(
      "../../../dist/widgets/content/BigFooter.js"
    )) as Record<string, unknown>;
    const cardModule = (await import(
      "../../../dist/widgets/content/DiscoveryCard.js"
    )) as Record<string, unknown>;
    const consentModule = (await import(
      "../../../dist/views/shared/ConsentBannerView.js"
    )) as Record<string, unknown>;
    return {
      UnifiedLandingPage: pageModule.UnifiedLandingPage as TestComponent,
      BigFooterShell: footerModule.BigFooterShell as TestComponent,
      DiscoveryCard: cardModule.DiscoveryCard as TestComponent,
      ConsentBannerView: consentModule.ConsentBannerView as TestComponent,
    };
  })();
  return runtimePromise;
}

const sharedProps = {
  recipeRailTitle: "Rail Title Sentinel",
  recipeRailEmptyMessage: "Rail empty sentinel.",
  recipeRail: [
    {
      id: "rail-1",
      slug: "rail-one",
      title: "Rail One Sentinel",
      imageUrl: null,
      communityRating: 4.5,
      authorDisplayName: "Author Sentinel",
      href: "/recipe/rail-1/rail-one",
    },
    {
      id: "rail-2",
      slug: "rail-two",
      title: "Rail Two Sentinel",
      href: "/recipe/rail-2/rail-two",
    },
  ],
  featuresTitle: "Features Title Sentinel",
  features: [
    {
    title: "AI Tweak Sentinel",
    description: "Tweak desc.",
    detail: "Tweak detail sentinel.",
    imageUrl: "https://example.com/tweak.jpg",
    imageAlt: "Tweak photo sentinel",
    href: "/ai",
    ctaLabel: "Try AI",
    examplesTitle: "Examples Title Sentinel",
    examples: [
      { label: "Example One", prompt: "Prompt One Sentinel", result: "Result One Sentinel" },
      { label: "Example Two", prompt: "Prompt Two Sentinel", result: "Result Two Sentinel" },
    ],
    comparison: {
      toggleLabel: "Toggle Sentinel",
      beforeLabel: "Before Label Sentinel",
      beforeText: "Before Text Sentinel",
      afterLabel: "After Label Sentinel",
      afterText: "After Text Sentinel",
    },
  },
    {
      title: "Import Sentinel",
      description: "Import desc.",
      href: "/import",
      ctaLabel: "Import",
      imageUrl: "https://example.com/import.jpg",
      imageAlt: "Import photo sentinel",
    },
    { title: "Planning Sentinel", description: "Plan desc.", href: "/plans", ctaLabel: "Plan" },
    { title: "Cook Mode Sentinel", description: "Cook desc.", href: "/cook", ctaLabel: "Cook" },
    {
    title: "MCP Sentinel",
    description: "MCP desc.",
    href: "/mcp",
    ctaLabel: "MCP",
    examples: [{ label: "MCP Example", prompt: "MCP Prompt Sentinel", result: "MCP Result Sentinel" }],
  },
  ],
};

const guestProps = {
  ...sharedProps,
  variant: "guest" as const,
  heroTitle: "Hero Sentinel",
  heroSubtitle: "Hero subtitle sentinel.",
  signInCta: { label: "Sign In Sentinel", href: "/signin" },
  signUpCta: { label: "Sign Up Sentinel", href: "/signup" },
};

const signedInProps = {
  ...sharedProps,
  variant: "signed-in" as const,
  title: "Welcome Sentinel",
  subtitle: "Subtitle sentinel.",
  todaysMealPlanTitle: "Today Sentinel",
  todaysMealPlan: {
    planTitle: "Plan Title Sentinel",
    entries: [{ id: "e1", title: "Entry Sentinel", subtitle: "Dinner", href: "/recipes/e1" }],
  },
  recentTitle: "Recent Sentinel",
  recentEmptyMessage: "Recent empty sentinel.",
  recentRecipes: [
    { id: "r1", href: "/recipes/r1", title: "Recent One Sentinel", subtitle: "4 servings", rating: 4 },
  ],
};

void test("UnifiedLandingPage is exported from its built per-component page module", async () => {
  const { UnifiedLandingPage } = await loadRuntime();
  assert.equal(typeof UnifiedLandingPage, "function");
  const types = readRepoFile("dist/pages/eciperay/UnifiedLandingPage.d.ts");
  assert.match(types, /UnifiedLandingPage/);
  // The prop/data types live in UnifiedLandingPageTypes (split out so
  // each module stays under max-lines, #1006), so the page module's
  // built declarations re-export them rather than declaring them
  // inline; the declarations themselves are pinned on the Types
  // module below — pinning each type on the module that declares it,
  // as tranches 1/2 do for their built per-component modules.
  assert.match(types, /export type \{[^}]*UnifiedLandingPageProps[^}]*\} from "\.\/UnifiedLandingPageTypes\.js"/);
  assert.match(types, /export type \{[^}]*UnifiedLandingPageRecipeRailItem[^}]*\} from "\.\/UnifiedLandingPageTypes\.js"/);
  assert.match(types, /export type \{[^}]*UnifiedLandingPageFeature[^}]*\} from "\.\/UnifiedLandingPageTypes\.js"/);
  assert.match(types, /export type \{[^}]*UnifiedLandingPageMealPlan[^}]*\} from "\.\/UnifiedLandingPageTypes\.js"/);
  const ownTypes = readRepoFile("dist/pages/eciperay/UnifiedLandingPageTypes.d.ts");
  assert.match(ownTypes, /export type UnifiedLandingPageProps =/);
  assert.match(ownTypes, /export type UnifiedLandingPageRecipeRailItem =/);
  assert.match(ownTypes, /export type UnifiedLandingPageFeature =/);
  assert.match(ownTypes, /export type UnifiedLandingPageMealPlan =/);
});

void test("the shell is BigFooterShell; the rail renders its cards in host order with title only", async () => {
  const { UnifiedLandingPage, BigFooterShell } = await loadRuntime();
  const tree = UnifiedLandingPage({ ...guestProps });
  assert.equal(tree.type, BigFooterShell);
  const html = await renderSsr(await renderElement(guestProps), { stripStyle: true });
  const one = html.indexOf("Rail One Sentinel");
  const two = html.indexOf("Rail Two Sentinel");
  assert.ok(one !== -1 && two !== -1 && one < two, "rail cards render in host order");
  assert.ok(!html.includes("By Author Sentinel"), "the #1205 tile renders no author line");
  assert.ok(!html.includes("Rated 4.5 out of 5"), "the #1205 tile renders no rating line");
  assert.ok(html.includes('href="/recipe/rail-1/rail-one"'), "the first card links to its permalink");
  assert.ok(html.includes('href="/recipe/rail-2/rail-two"'), "the second card links to its permalink");
});

void test("guest lead renders hero + sign-in/sign-up links and no meal plan; signed-in lead renders plan + recents and no hero CTAs", async () => {
  const guestHtml = await renderSsr(
    await renderElement(guestProps),
    { stripStyle: true },
  );
  assert.ok(guestHtml.includes("Hero Sentinel"));
  assert.ok(guestHtml.includes('href="/signin"'));
  assert.ok(guestHtml.includes('href="/signup"'));
  assert.ok(!guestHtml.includes("Plan Title Sentinel"));

  const signedInHtml = await renderSsr(await renderElement(signedInProps), { stripStyle: true });
  assert.ok(signedInHtml.includes("Welcome Sentinel"));
  assert.ok(signedInHtml.includes("Plan Title Sentinel"));
  assert.ok(signedInHtml.includes("Entry Sentinel"));
  assert.ok(signedInHtml.includes("Recent One Sentinel"));
  assert.ok(!signedInHtml.includes("Hero Sentinel"));
  assert.ok(!signedInHtml.includes('href="/signup"'));
});

void test("SSR: all five feature showcases render in array order with their href entry points, in both variants", async () => {
  for (const props of [guestProps, signedInProps]) {
    const html = await renderSsr(await renderElement(props), { stripStyle: true });
    const markers = [
      "AI Tweak Sentinel",
      "Import Sentinel",
      "Planning Sentinel",
      "Cook Mode Sentinel",
      "MCP Sentinel",
    ];
    const positions = markers.map((m) => html.indexOf(m));
    assert.ok(positions.every((at) => at !== -1), "all five features render");
    assert.deepEqual(positions, [...positions].sort((a, b) => a - b), "features render in array order");
    for (const href of ["/ai", "/import", "/plans", "/cook", "/mcp"]) {
      assert.ok(html.includes(`href="${href}"`), `feature entry point ${href} renders as a link`);
    }
    assert.ok(html.includes("Rail One Sentinel"), "the shared rail renders in both variants");
  }
});

void test("showcase rework: photo, full pitch, carousel examples (first slide only), and the before/after comparison (before until toggled)", async () => {
  const html = await renderSsr(await renderElement(guestProps), { stripStyle: true });
  assert.ok(html.includes("https://example.com/tweak.jpg"), "the feature photo renders");
  assert.ok(html.includes("Tweak detail sentinel."), "the second pitch paragraph renders");
  assert.ok(html.includes("Examples Title Sentinel"), "the examples heading renders");
  assert.ok(html.includes("Prompt One Sentinel"), "the first example is the shown slide");
  assert.ok(html.includes("Result One Sentinel"), "the active example's result renders");
  assert.ok(!html.includes("Prompt Two Sentinel"), "a later slide's prompt does not render");
  assert.ok(html.includes("Example 1 of 2"), "the carousel position indicator renders");
  assert.ok(html.includes("Show example 2 of 2: Example Two"), "the carousel dot navigation names the next slide");
  assert.ok(html.includes("MCP Prompt Sentinel"), "the MCP example renders in its showcase");
  assert.ok(html.includes("Before Text Sentinel"), "the comparison shows its before text");
  assert.ok(!html.includes("After Text Sentinel"), "the comparison hides its after text until toggled");
});

void test("showcase images render beside the copy and alternate sides; a feature's own imageSide wins", async () => {
  const html = await renderSsr(await renderElement(guestProps), { stripStyle: true });
  const tweakImage = html.indexOf("https://example.com/tweak.jpg");
  const tweakTitle = html.indexOf("AI Tweak Sentinel");
  assert.ok(tweakImage !== -1 && tweakTitle !== -1 && tweakImage < tweakTitle, "first showcase: image on the left of the copy");
  const importImage = html.indexOf("https://example.com/import.jpg");
  const importTitle = html.indexOf("Import Sentinel");
  assert.ok(importImage !== -1 && importTitle !== -1 && importTitle < importImage, "second showcase: sides alternate — image on the right");
  const flipped = {
    ...guestProps,
    features: guestProps.features.map((f, i) => (i === 0 ? { ...f, imageSide: "right" as const } : f)),
  };
  const flippedHtml = await renderSsr(await renderElement(flipped), { stripStyle: true });
  assert.ok(
    flippedHtml.indexOf("AI Tweak Sentinel") < flippedHtml.indexOf("https://example.com/tweak.jpg"),
    "a feature's imageSide prop overrides the alternation",
  );
});

void test("banners (#879): absent by default; consent data crosses unchanged when present", async () => {
  const { UnifiedLandingPage, ConsentBannerView } = await loadRuntime();
  const bare = UnifiedLandingPage({ ...guestProps });
  assert.equal(findAllByType(bare, ConsentBannerView).length, 0);
  const consentBanner = {
    messageBeforeLink: "We use cookies as described in our",
    linkLabel: "privacy policy",
    linkHref: "/privacy",
    messageAfterLink: ".",
    onAccept: () => {
      /* noop */
    },
    onDecline: () => {
      /* noop */
    },
  };
  const withBanner = UnifiedLandingPage({ ...guestProps, consentBanner });
  const els = findAllByType(withBanner, ConsentBannerView);
  assert.equal(els.length, 1);
  assert.deepEqual(els[0].props, consentBanner);
});

async function renderElement(props: Record<string, unknown>): Promise<ReactNode> {
  const { UnifiedLandingPage } = await loadRuntime();
  const Page = UnifiedLandingPage as unknown as (p: Record<string, unknown>) => ReactNode;
  return <Page {...props} />;
}
