import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import type { ComponentType, ReactNode } from "react";

type TestComponent = ComponentType<Record<string, unknown>>;
type TestRuntime = {
  React: unknown;
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: TestComponent;
  createTamaguiConfig: (theme: unknown) => Record<string, unknown>;
  baseTheme: unknown;
  BigFooter: TestComponent;
  BigFooterShell: TestComponent;
  VoiceProvider: TestComponent;
  fixtureVoice: unknown;
};

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
function readCode(rel: string): string {
  return readFileSync(join(root, rel), "utf8")
    .replaceAll(/\/\*[\s\S]*?\*\//g, "")
    .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
}
const bigFooter = readCode("src/widgets/content/BigFooter.tsx");
void test("BigFooter renders all sections from the one footer data object", () => {
  assert.match(bigFooter, /export type BigFooterData = \{/);
  assert.match(bigFooter, /brand: BigFooterBrand;/);
  assert.match(bigFooter, /columns: BigFooterColumn\[\];/);
  assert.match(bigFooter, /storeLinks: BigFooterStoreLink\[\];/);
  assert.match(bigFooter, /socialLinks: BigFooterSocialLink\[\];/);
  assert.match(bigFooter, /columns\.map\(\(column\) =>/);
  assert.match(bigFooter, /column\.links\.map\(\(link\) =>/);
  assert.match(bigFooter, /storeLinks\.map\(\(link\) =>/);
  assert.match(bigFooter, /socialLinks\.map\(\(link\) =>/);
  // Nothing app-specific is hardcoded: no app names, no legal
  // labels, no routes — content is caller data only (#320).
  for (const baked of [
    "Eciperay",
    "Memorize",
    "Privacy",
    "Terms",
    "Do Not Sell",
    "/privacy",
    "/terms",
  ]) {
    assert.ok(!bigFooter.includes(baked), `BigFooter must not hardcode ${baked}`);
  }
  assert.ok(!bigFooter.includes('onPress'), "footer navigation is links, never press callbacks");
});
void test("store and social entries are real links with accessible names", () => {
  // Store links (#466): a real anchor wrapping the store's
  // official badge, named by the label — never a plain Button.
  assert.match(bigFooter, /<StyledBigFooterStoreAnchor/);
  assert.match(bigFooter, /store: BigFooterStore;/);
  assert.ok(!bigFooter.includes('<Button'), "store links must not render as Buttons (#466)");
  // Social entries: an anchor carrying the href, named by the label.
  assert.match(bigFooter, /accessibilityRole: "link",\s*accessibilityLabel: link\.label/);
  assert.match(bigFooter, /href=\{link\.href\}/);
  // Social glyphs are the Feather social icons (Stephen's adjustment),
  // exported under semantic usage names (Social*Icon), never the raw
  // Feather glyph names (icons module convention, PR #413 review).
  for (const icon of [
    "SocialFacebookIcon",
    "SocialInstagramIcon",
    "SocialTwitterIcon",
    "SocialYoutubeIcon",
    "SocialGithubIcon",
    "SocialLinkedinIcon",
  ]) {
    assert.ok(bigFooter.includes(icon), `BigFooter maps a Feather social glyph: ${icon}`);
  }
  assert.match(bigFooter, /icon: BigFooterSocialIcon/);
});
void test("the mobile stack breakpoint is named and the shell is sticky in flow", () => {
  // BIG_FOOTER_STACK_BREAKPOINT was a documentation-only const, removed as unused in the T5 lint sweep; the 640px collapse is structural (basis + wrap, pinned below).
  assert.match(bigFooter, /style=\{\{ flexBasis: BIG_FOOTER_COLUMN_BASIS \}\}/);
  assert.match(bigFooter, /<Row wrap/);
  // Page-scroll model (#547, revised #857): the web shell is a
  // flex column with minHeight 100dvh and exactly two children —
  // the growing content region and the footer, separated by the
  // token clearance gap (gap "xl" = the $6 spacing step). The
  // pre-#857 space-between pinning put all slack between content
  // and footer as an empty band; now the content region grows so
  // slack lives inside the content area, the footer stays pinned
  // to the viewport bottom on short pages, and follows directly
  // below content on long pages. The minimum height is
  // platform-specific (PR #413 review): 100dvh on web, 100% of
  // the parent's available height by default — React Native
  // does not support viewport units for minHeight.
  assert.match(bigFooter, /minHeight=\{\{ default: "100%", web: "100dvh" \}\}/);
  // #971: the shell root also paints the page background
  // ($background) so the paint covers the full viewport.
  assert.match(
    bigFooter,
    /<Col minHeight=\{\{ default: "100%", web: "100dvh" \}\} gap="xl" backgroundColor="\$background">/,
  );
  assert.ok(
    !bigFooter.includes('<Col minHeight="100dvh"'),
    "the shell must not pass a raw 100dvh minHeight to native",
  );
  // The content region is the positioned, growing wrapper around
  // the PageContentColumn, so an absolute-fill child (StepOverlay)
  // cannot cover the footer. #628: the PageContentColumn
  // (positioned itself, capped at 1200px and centered) renders
  // inside that region; the footer stays its full-width sibling.
  assert.match(bigFooter, /<Col grow shrink position="relative">\s*<PageContentColumn>/);
  assert.match(
    bigFooter,
    /<PageContentColumn>\s*\{headerNode\}\s*\{children\}\s*<\/PageContentColumn>/,
  );
  assert.ok(!bigFooter.includes('flexBasis="auto"'), "the bounded content region is gone (#547)");
  assert.ok(!/position="(fixed|absolute)"/.test(bigFooter), "the footer is in flow, never pinned");
});
void test("BigFooter is internal — not exported from the components barrel or the package (#298)", () => {
  const barrel = readCode("src/widgets/index.ts");
  assert.ok(
    !barrel.includes("BigFooter"),
    "BigFooter must not be exported from src/widgets/index.ts",
  );
  const pagesBarrel = readCode("src/pages/index.ts");
  assert.match(pagesBarrel, /type BigFooterData/, "the footer data types are the pages contract");
  assert.ok(
    !pagesBarrel.includes('export { BigFooter,'),
    "the component itself is not a package export",
  );
  assert.ok(
    !existsSync(join(root, "src/widgets/PublicFrameFooter.tsx")),
    "PublicFrameFooter is retired (#410)",
  );
  assert.ok(!barrel.includes("PublicFrameFooter"), "PublicFrameFooter is removed from the barrel");
});
void test("every page component renders BigFooter through the shell from a footer prop", () => {
  const pagesDir = join(root, "src", "pages");
  const exceptions = new Set([
    "BoundedList.tsx",
    "StepNavControls.tsx",
    // recipeRow.tsx is the shared recipe-row composition (#657)
    // RecipesPage and HomePage render — page-local scaffolding,
    // not a page; it renders no footer of its own.
    "recipeRow.tsx",
    // The cooking-mode pages are full-screen views (#752/#753,
    // Stephen's Storybook-review direction 2026-11-20): they
    // render NO Big Footer and take no footer prop — they frame
    // themselves in FullScreenShell instead. They are the
    // standing exception to the #410 every-page-footer rule.
    "CookingModePage.tsx",
    "MealCookingModePage.tsx",
    "fixtures.ts",
    "useCatalogPagination.ts",
    "index.ts",
    // The colocated Android VR baselines (#530) — PNGs, not a page
    // module; their placement is pinned by
    // test/visualRegressionScope.test.ts.
    "__snapshots__",
  ]);
  const pages: string[] = [];
  // #710: pages live one level down, under src/pages/<host-app>/.
  for (const host of readdirSync(pagesDir)) {
    if (host === "index.ts" || host === "__snapshots__") continue;
    for (const entry of readdirSync(join(pagesDir, host))) {
      if (
        entry.endsWith(".stories.tsx") ||
        entry.endsWith(".test.ts") ||
        entry.endsWith(".test.tsx") ||
        entry.endsWith(".test.steps.md") ||
        exceptions.has(entry)
      )
        continue;
      assert.ok(entry.endsWith(".tsx"), `unaccounted pages file ${host}/${entry}`);
      pages.push(`${host}/${entry}`);
    }
  }
  assert.ok(pages.length >= 38, `expected at least 38 page modules, found ${pages.length}`);
  for (const entry of pages) {
    const code = readCode(join("src", "pages", entry));
    assert.ok(
      code.includes("BigFooterShell") || code.includes("<BigFooter"),
      `${entry} does not render BigFooter/BigFooterShell — every page renders the footer (#410)`,
    );
    assert.ok(
      code.includes('footer?: BigFooterData'),
      `${entry} takes no footer?: BigFooterData prop`,
    );
    assert.ok(
      !code.includes("PublicFrameFooter"),
      `${entry} still renders the retired PublicFrameFooter`,
    );
  }
});
void test("the no-footer branch carries its own viewport minimum and background paint (#971)", () => {
  // No footer data: no footer band, but since #971 the branch
  // is itself a full-viewport shell — its root carries the
  // platform minHeight and paints $background, so a footerless
  // page's background covers the whole viewport instead of
  // ending at content height with the browser's white below
  // it. (Pages composed inside a frame that owns the layout
  // opt out through the nested/content modes, not this branch;
  // overlay mode is the #729 case, pinned by its own test
  // below.) The no-footer branch must come before (and stay
  // clear of) the with-footer viewport shell.
  const noFooterBranch = bigFooter.indexOf("if (!footer)");
  assert.ok(noFooterBranch !== -1, "BigFooterShell handles the no-footer case explicitly");
  assert.match(
    bigFooter,
    /if \(!footer\) \{\s*return \(\s*<Col grow position="relative" minHeight=\{\{ default: "100%", web: "100dvh" \}\} backgroundColor="\$background">/,
    "the no-footer branch root carries the viewport minimum and the $background paint (#971)",
  );
  assert.ok(
    noFooterBranch < bigFooter.indexOf('gap="xl"', noFooterBranch),
    "the no-footer branch precedes the with-footer viewport-height shell",
  );
  assert.match(bigFooter, /padding: tokens\.spacing\[3\]/, "social links keep a ≥44px target");
});
void test("native scroll ownership is an explicit shell mode, independent of footer data (PR #556)", () => {
  // The mode type is a type alias (Stephen's code style) with
  // the three owners: the shell's ScrollView (default), the
  // page content's own list/scroll region, or an enclosing
  // shell (nested pages opt out of scrolling entirely).
  assert.match(
    bigFooter,
    /type BigFooterShellScrollMode = "shell" \| "content" \| "nested" \| "overlay";/,
  );
  assert.match(bigFooter, /scrollMode\?: BigFooterShellScrollMode;/);
  assert.match(bigFooter, /scrollMode = "shell"/, "the shell scroller is the default mode");
  // Native handling comes FIRST and never consults footer
  // data: a standalone page with no footer scrolls on native
  // exactly like one with a footer (the footerless SignUpPage
  // stall CodeRabbit flagged on PR #556).
  const nativeBranch = bigFooter.indexOf("if (!isWeb)");
  assert.ok(nativeBranch !== -1, "BigFooterShell handles native explicitly");
  assert.ok(
    nativeBranch < bigFooter.indexOf("if (!footer)"),
    "the native branch precedes the web footer branch — native scrolling ignores footer data",
  );
  // "content" mode: a bounded frame and NO scroller, so a
  // page's FlatList / ScrollRegion is never nested inside the
  // shell's plain ScrollView (the RecipesPage windowing bug).
  assert.match(
    bigFooter,
    /if \(scrollMode === "content" \|\| scrollMode === "overlay"\) \{\s*return \(\s*<Col grow shrink position="relative">\s*\{headerNode\}\s*<Col grow shrink position="relative">\s*\{children\}/,
  );
  // "nested" mode: the growing column only — no scroller, no
  // bounded frame; the enclosing shell stays the scroll owner.
  assert.match(
    bigFooter,
    /if \(scrollMode === "nested"\) \{\s*return \(\s*<Col grow position="relative">\s*\{children\}/,
  );
});
void test("overlay pages get a viewport-bounded region with or without footer data (#729)", () => {
  // The cooking-mode pages' content is StepOverlay — absolute
  // inset 0, no intrinsic height — so the shell must bound its
  // region to the viewport even when the host supplies no
  // footer data (the eciperay host's composition, where the
  // step view rendered invisible). The overlay branch is its
  // own web branch, ahead of the footer branches: a bounded
  // full-width positioned region (StepOverlay is a full-screen
  // shell — the #628 column cap would leave the page showing
  // through at the sides), with the footer in flow below it
  // when one is supplied.
  assert.match(
    bigFooter,
    /if \(scrollMode === "overlay"\) \{\s*return \(\s*<Col\s+minHeight=\{\{ default: "100%", web: "100dvh" \}\} between backgroundColor="\$background">/,
  );
  assert.match(
    bigFooter,
    /<Col grow shrink position="relative">\s*\{children\}\s*<\/Col>\s*\{footer \? <BigFooter footer=\{footer\} \/> : null\}/,
  );
  assert.ok(
    bigFooter.indexOf('if (scrollMode === "overlay")') < bigFooter.indexOf("if (!footer)"),
    "the web overlay branch precedes the web footer branches",
  );
  // The cooking-mode pages were the overlay mode's consumers;
  // since #752/#753 they render NO footer at all and frame
  // their StepOverlay in FullScreenShell instead — the overlay
  // branch above remains the shell's footer-bearing form of
  // the same viewport-bounded region.
  for (const entry of ["eciperay/CookingModePage.tsx", "eciperay/MealCookingModePage.tsx"]) {
    const code = readCode(join("src", "pages", entry));
    assert.ok(
      code.includes("<FullScreenShell>"),
      `${entry} must frame its StepOverlay shell in FullScreenShell`,
    );
  }
  // The regression stories render the exact no-footer host
  // composition for both pages.
  for (const entry of [
    "eciperay/CookingModePage.stories.tsx",
    "eciperay/MealCookingModePage.stories.tsx",
  ]) {
    const code = readCode(join("src", "pages", entry));
    assert.ok(code.includes("export const NoFooter"), `${entry} must carry a NoFooter story`);
  }
});
void test("list and self-scrolling pages put the shell in content mode (PR #556)", () => {
  // Every page whose content owns native scrolling — the
  // BoundedList catalog/verse pages and the ScrollRegion /
  // ScrollShell pages — renders its shell in "content" mode,
  // and the two frame pages slot self-scrolling surfaces, so
  // they do the same. A page left in the default mode would
  // nest its scroller inside the shell's ScrollView whenever
  // a host supplies footer data.
  for (const entry of [
    "eciperay/RecipesPage.tsx",
    "memorize/MyVersesPage.tsx",
    "memorize/VerseSearchPage.tsx",
    "memorize/MemorizeReviewPage.tsx",
    "eciperay/RecipeFormPage.tsx",
    "eciperay/RecipeDetailPage.tsx",
    "eciperay/AppShellPage.tsx",
    "memorize/TabbedShellPage.tsx",
  ]) {
    const code = readCode(join("src", "pages", entry));
    assert.ok(
      code.includes('scrollMode="content"'),
      `${entry} must render BigFooterShell with scrollMode="content"`,
    );
    assert.ok(
      !/<BigFooterShell footer=\{[^}]*\}>/.test(code),
      `${entry} still renders a modeless BigFooterShell`,
    );
  }
  // A plain content page keeps the default: SignUpPage renders
  // the shell with no scrollMode, so the shell's ScrollView
  // owns its native scrolling with or without footer data.
  const signUp = readCode("src/pages/eciperay/SignUpPage.tsx");
  assert.match(signUp, /<BigFooterShell footer=\{footer\}>/);
  assert.ok(!signUp.includes("scrollMode"), "SignUpPage stays in the default shell mode");
});
void test("composed pages keep exactly one native scroll owner (PR #556 round 2)", () => {
  // MealsHubPage plans tab: the hub shell is a content-mode
  // bounded frame, so MealPlansPage's own shell ScrollView is
  // the tab's single native scroller and the pinned header
  // stays outside it. (The meals tab keeps the default shell:
  // its plain ScreenContainer content has no scroller of its
  // own.)
  const mealsHub = readCode("src/pages/eciperay/MealsHubPage.tsx");
  assert.match(
    mealsHub,
    /<BigFooterShell footer=\{footer\} scrollMode="content">\s*<PinnedHeaderShell/,
    "the plans tab's hub shell must be content mode",
  );
  // The form-shell pages compose RecipeFormPage, whose
  // ScrollRegion is the screen's single native scroller: their
  // shells are content-mode frames, never a second ScrollView
  // around the region. EditVersionPage's not-editable state
  // renders no form, so that branch keeps the default shell.
  for (const entry of ["eciperay/EditRecipePage.tsx", "eciperay/ManualEntryPage.tsx"]) {
    const code = readCode(join("src", "pages", entry));
    assert.ok(
      code.includes('<BigFooterShell footer={footer} scrollMode="content">'),
      `${entry} must render its shell in content mode`,
    );
  }
  const editVersion = readCode("src/pages/eciperay/EditVersionPage.tsx");
  assert.ok(
    editVersion.includes('<BigFooterShell footer={props.footer} scrollMode="content">'),
    "EditVersionPage's editable branch must render its shell in content mode",
  );
  assert.match(
    editVersion,
    /<BigFooterShell footer=\{props\.footer\}>\s*<ScreenContainer>\s*<Text variant="error">/,
    "EditVersionPage's not-editable branch keeps the default shell — it renders no form",
  );
});
void test("on native the shell renders one ScrollView and no BigFooter (#547)", () => {
  // BigFooter is web-only (Stephen's #547 addendum): native uses
  // bottom navigation instead, so the native branch renders no
  // BigFooter at all. Native has no document scroll, so the
  // shell renders ONE ScrollView wrapping the page content —
  // the page's single scroller — whose content container grows
  // to at least the available height.
  assert.match(bigFooter, /if \(!isWeb\) \{/);
  assert.match(
    bigFooter,
    /<ScrollView flex=\{1\} keyboardShouldPersistTaps="handled">\s*<Col grow minHeight="100%" position="relative">\s*\{headerNode\}\s*\{children\}/,
  );
  assert.equal(
    (bigFooter.match(/<ScrollView/g) ?? []).length,
    1,
    "BigFooterShell's only ScrollView is the native shell scroller",
  );
  // Exactly one BigFooter renders per web branch, and the
  // branches are mutually exclusive: the default with-footer
  // branch and the #729 overlay branch (which renders it only
  // when footer data exists) — two textual occurrences, never
  // two renders. Native renders none (#547).
  assert.equal(
    (bigFooter.match(/<BigFooter footer=\{footer\} \/>/g) ?? []).length,
    2,
    "the shell renders BigFooter once per web branch, on web only (#547, #729)",
  );
});
void test("composed pages and stories render exactly one footer", () => {
  // AiSessionPage: ALL states (loading skeleton, start and
  // in-session) render through the shell — the start state used
  // to return early without it. The three branches are mutually
  // exclusive, so exactly one footer renders per state.
  const aiSession = readCode("src/pages/eciperay/AiSessionPage.tsx");
  assert.equal(
    (aiSession.match(/<BigFooterShell footer=\{footer\}>/g) ?? []).length,
    3,
    "AiSessionPage renders the footer in the loading, start and in-session states",
  );
  // MealsHubPage: the hub owns the footer on BOTH tabs (PR #413
  // review). On the plans tab the hub's shell encloses the pinned
  // header AND MealPlansPage, so the shell's viewport minimum spans
  // the full pinned layout; MealPlansPage gets NO footer there (an
  // inner shell below the header pushed the footer one header
  // height past the viewport bottom on short lists).
  const mealsHub = readCode("src/pages/eciperay/MealsHubPage.tsx");
  assert.match(
    mealsHub,
    /<BigFooterShell footer=\{footer\} scrollMode="content">\s*<PinnedHeaderShell[\s\S]*?<MealPlansPage/,
    "the plans tab's footer shell encloses the pinned header and MealPlansPage",
  );
  assert.doesNotMatch(
    mealsHub,
    /<MealPlansPage\b[^>]*\bfooter\b/,
    "MealPlansPage must not receive the footer on the plans tab — the hub shell owns it",
  );
  // Nested compositions: the outer page owns the footer; the
  // nested form/page gets no footer prop.
  for (const story of [
    "src/pages/eciperay/EditRecipePage.stories.tsx",
    "src/pages/eciperay/ManualEntryPage.stories.tsx",
    "src/pages/eciperay/EditVersionPage.stories.tsx",
  ]) {
    assert.doesNotMatch(
      readCode(story),
      /<RecipeFormPage\b[^>]*\bfooter\b/,
      `${story} must not supply a footer to the nested RecipeFormPage`,
    );
  }
  // #473: PublicPageFrame is retired — the recipe page owns its
  // footer itself, so its stories supply the footer to the page
  // (the public surface's stories are RecipeDetailPage's guest
  // stories since #757 merged the pages).
  assert.match(
    readCode("src/pages/eciperay/RecipeDetailPage.stories.tsx"),
    /<RecipeDetailPage footer=\{eciperayFooterFixture\}/,
    "the RecipeDetailPage stories supply the footer to the page itself — the page owns it (#473)",
  );
});
void test("the eciperay story fixture carries the Legal column convention as data", () => {
  const fixtures = readCode("src/pages/shared/fixtures.ts");
  assert.ok(fixtures.includes("eciperayFooterFixture"), "eciperay footer fixture exists");
  assert.ok(
    fixtures.includes('"Do Not Sell or Share My Personal Information"') ||
      fixtures.includes("Do Not Sell or Share My Personal Information"),
  );
  assert.ok(fixtures.includes("memorizeFooterFixture"), "memorize footer fixture exists");
});
let runtimePromise: Promise<TestRuntime> | undefined;
function loadRuntime(): Promise<TestRuntime> {
  runtimePromise ??= (async () => {
    const reactModule = await import("react");
    const React = reactModule.default as unknown;
    const serverModule = (await import("react-dom/server")) as Record<string, unknown>;
    const renderToString = serverModule.renderToString as TestRuntime["renderToString"];
    const tamaguiModule: Record<string, unknown> = await import("tamagui");
    const configModule = (await import("../../../dist/tamagui.config.js")) as Record<string, unknown>;
    const themes = (await import("../../../dist/themes/index.js")) as Record<string, unknown>;
    const footerModule = (await import("../../../dist/widgets/content/BigFooter.js")) as Record<string, unknown>;
    const voiceModule = (await import("../../../dist/voice/index.js")) as Record<string, unknown>;
    const voiceFixtures = (await import("../../../dist/voice/fixtures.js")) as Record<string, unknown>;
    return {
      React,
      renderToString,
      TamaguiProvider: tamaguiModule.TamaguiProvider as TestComponent,
      createTamaguiConfig: configModule.createTamaguiConfig as TestRuntime["createTamaguiConfig"],
      baseTheme: themes.baseTheme ?? configModule.baseTheme,
      BigFooter: footerModule.BigFooter as TestComponent,
      BigFooterShell: footerModule.BigFooterShell as TestComponent,
      VoiceProvider: voiceModule.VoiceProvider as TestComponent,
      fixtureVoice: voiceFixtures.fixtureVoice,
    };
  })();
  return runtimePromise;
}
const footerData = {
  brand: {
    label: "Eciperay",
    href: "/",
  },
  columns: [
    {
      title: "Legal",
      links: [
        {
          label: "Privacy Policy",
          href: "/privacy",
        },
        {
          label: "Terms of Service",
          href: "/terms",
        },
        {
          label: "Do Not Sell or Share My Personal Information",
          href: "/do-not-sell-or-share",
        },
      ],
    },
  ],
  storeLinks: [
    {
      label: "Download on the App Store",
      href: "/app-store",
      store: "app-store",
    },
  ],
  socialLinks: [
    {
      label: "Eciperay on Facebook",
      href: "/social/facebook",
      icon: "facebook",
    },
  ],
};
void test("SSR: BigFooter renders brand, columns, store and social links as anchors", async () => {
  const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme, BigFooter } =
    await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  const html = renderToString(
    <TamaguiProvider config={config} defaultTheme="light">
      <BigFooter footer={footerData} />
    </TamaguiProvider>,
  );
  for (const [label, href] of [
    ["Privacy Policy", "/privacy"],
    ["Terms of Service", "/terms"],
    ["Do Not Sell or Share My Personal Information", "/do-not-sell-or-share"],
    ["Download on the App Store", "/app-store"],
  ] as const) {
    assert.ok(html.includes(label), `${label} renders`);
    assert.ok(new RegExp(`<a [^>]*href="${href}"`).test(html), `${label} is an anchor to ${href}`);
  }
  assert.ok(html.includes("Eciperay"), "the brand wordmark renders");
  const socialAnchor = /<a [^>]*href="\/social\/facebook"[^>]*>/.exec(html)?.[0];
  assert.ok(socialAnchor, "the social link renders as an anchor to its href");
  assert.ok(
    socialAnchor.includes('aria-label="Eciperay on Facebook"'),
    "the social anchor carries its accessible name as aria-label",
  );
});
void test("SSR: an exported page renders its footer from the footer prop", async () => {
  const {
    renderToString,
    TamaguiProvider,
    createTamaguiConfig,
    baseTheme,
    VoiceProvider,
    fixtureVoice,
  } = await loadRuntime();
  const signInModule = (await import("../../../dist/pages/eciperay/SignInPage.js")) as Record<string, unknown>;
  const SignInPage = signInModule.SignInPage as TestComponent;
  const config = createTamaguiConfig(baseTheme);
  const html = renderToString(
    <TamaguiProvider config={config} defaultTheme="light">
      <VoiceProvider voice={fixtureVoice}>
        <SignInPage
          email=""
          password=""
          onEmailChange={() => { /* noop */ }}
          onPasswordChange={() => { /* noop */ }}
          onSubmit={() => { /* noop */ }}
          signUpHref="/signup"
          forgotPasswordHref="/forgot-password"
          footer={footerData}
        />
      </VoiceProvider>
    </TamaguiProvider>,
  );
  assert.ok(
    html.includes("Do Not Sell or Share My Personal Information"),
    "the page renders its BigFooter legal column",
  );
  assert.ok(
    new RegExp(`<a [^>]*href="/do-not-sell-or-share"`).test(html),
    "the page footer's legal link is an anchor",
  );
});
void describe("bigFooterBrandWordmark", () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
  function readCode(rel: string) {
    return readFileSync(join(root, rel), "utf8")
      .replaceAll(/\/\*[\s\S]*?\*\//g, "")
      .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
  }
  const footer = readCode("src/widgets/content/BigFooter.tsx");
  void test("BigFooterBrand carries no logo slot — brand identity is data only (#688)", () => {
    assert.match(footer, /export type BigFooterBrand = \{/);
    assert.ok(!footer.includes('logo?:'), "the brand type must not carry a logo slot (#688)");
    assert.ok(
      !footer.includes('brand.logo'),
      "the footer must not render a host-supplied logo (#688)",
    );
    assert.ok(
      !footer.includes('BIG_FOOTER_BRAND_LOGO_HEIGHT'),
      "the DS-owned logo box height is gone with the slot (#688)",
    );
  });
  void test("the brand anchor renders the DS-owned text wordmark (#688)", () => {
    assert.match(footer, /\{brand\.label\}/);
    // The brand anchor keeps the label as its accessible name and
    // stays a real link to the brand href.
    assert.match(footer, /accessibilityLabel: brand\.label/);
    assert.match(footer, /href=\{brand\.href\}/);
  });
  let runtimePromise: Promise<TestRuntime> | undefined;
  function loadRuntime(): Promise<TestRuntime> {
    runtimePromise ??= (async () => {
      const reactModule = await import("react");
      const React = reactModule.default as unknown;
      const serverModule = (await import("react-dom/server")) as Record<string, unknown>;
      const renderToString = serverModule.renderToString as TestRuntime["renderToString"];
      const tamaguiModule: Record<string, unknown> = await import("tamagui");
      const configModule = (await import("../../../dist/tamagui.config.js")) as Record<string, unknown>;
      const themes = (await import("../../../dist/themes/index.js")) as Record<string, unknown>;
      const footerModule = (await import("../../../dist/widgets/content/BigFooter.js")) as Record<string, unknown>;
      return {
        React,
        renderToString,
        TamaguiProvider: tamaguiModule.TamaguiProvider as TestComponent,
        createTamaguiConfig: configModule.createTamaguiConfig as TestRuntime["createTamaguiConfig"],
        baseTheme: themes.baseTheme ?? configModule.baseTheme,
        BigFooter: footerModule.BigFooter as TestComponent,
        BigFooterShell: footerModule.BigFooterShell as TestComponent,
        VoiceProvider: undefined as unknown as TestComponent,
        fixtureVoice: undefined,
      };
    })();
    return runtimePromise;
  }
  const baseFooter = {
    brand: {
      label: "Eciperay",
      href: "/",
    },
    columns: [],
    storeLinks: [],
    socialLinks: [],
  };
  void test("SSR: the text wordmark renders inside the brand link, named by the brand label (#688)", async () => {
    const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme, BigFooter } =
      await loadRuntime();
    const config = createTamaguiConfig(baseTheme);
    const html = renderToString(
      <TamaguiProvider config={config} defaultTheme="light">
        <BigFooter footer={baseFooter} />
      </TamaguiProvider>,
    );
    const anchor = /<a [^>]*href="\/"[^>]*>/.exec(html)?.[0];
    assert.ok(anchor, "the brand renders as an anchor to the brand href");
    assert.ok(
      anchor.includes('aria-label="Eciperay"'),
      "the brand anchor carries the brand label as its accessible name",
    );
    assert.ok(html.includes(">Eciperay<"), "the text wordmark renders");
  });
});
void describe("bigFooterPrimary", () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
  function readCode(rel: string) {
    return readFileSync(join(root, rel), "utf8")
      .replaceAll(/\/\*[\s\S]*?\*\//g, "")
      .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
  }
  const footer = readCode("src/widgets/content/BigFooter.tsx");
  void test("the footer band fills with $footerBackground and carries no top divider (#465, #857)", () => {
    // #857: the band's fill is the footerBackground semantic token,
    // which each theme sets to its button (primary) color.
    assert.match(footer, /backgroundColor="\$footerBackground"/);
    assert.ok(
      !footer.includes('backgroundColor="$surface"'),
      "the band must not keep the surface fill",
    );
    assert.ok(!footer.includes('borderTopWidth'), "the solid primary band carries no divider line");
  });
  void test("the brand wordmark and social links ink in $onPrimary (#465)", () => {
    const styledBlocks = footer.match(/color: "\$onPrimary"/g) ?? [];
    assert.equal(
      styledBlocks.length,
      2,
      "brand anchor + social anchor styled frames use $onPrimary",
    );
    assert.ok(!footer.includes('color: "$primary"'), "no frame inks in $primary on the primary fill");
  });
  void test("column titles and column links ink in $onPrimary (#465)", () => {
    assert.match(footer, /<Text variant="label" color="\$onPrimary">/);
    assert.match(footer, /<TextLink[\s\S]*?color="\$onPrimary"/);
  });
  void test("social glyphs receive the resolved on-primary ink explicitly (#465)", () => {
    // react-native-svg cannot inherit the anchor's text color on
    // native, so the glyph color is the theme's onPrimary role
    // resolved through useTheme — never currentColor inheritance.
    assert.match(footer, /useTheme\(\)/);
    assert.match(
      footer,
      /const socialInk = typeof theme\.onPrimary\?\.val === "string" \? theme\.onPrimary\.val : "#ffffff";/,
    );
    assert.match(footer, /<IconGlyph size=\{24\} color=\{socialInk\} \/>/);
  });
  void test("store links are official badges, not secondary Buttons (#465 superseded by #466)", () => {
    // #465 kept store links as secondary Buttons on the primary
    // band; #466 superseded that: each store link is now a real
    // anchor wrapping its store's official badge artwork.
    assert.ok(!footer.includes('<Button'), "store links must not render as Buttons (#466)");
    assert.match(footer, /<StyledBigFooterStoreAnchor/);
    assert.match(footer, /STORE_BADGES/);
  });
});
void describe("bigFooterSideColumn", () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
  function readCode(rel: string) {
    return readFileSync(join(root, rel), "utf8")
      .replaceAll(/\/\*[\s\S]*?\*\//g, "")
      .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
  }
  const footer = readCode("src/widgets/content/BigFooter.tsx");
  void test("the side column renders after the link columns, inside the same row (#467)", () => {
    const columnsAt = footer.indexOf("columns.map((column)");
    const sideAt = footer.indexOf('testID="big-footer-side-column"');
    assert.ok(columnsAt !== -1, "link columns render");
    assert.ok(sideAt > columnsAt, "side column follows the link-columns region");
    const brandAt = footer.indexOf("<StyledBigFooterBrandAnchor");
    assert.ok(brandAt !== -1 && brandAt < columnsAt, "brand wordmark stays above the row");
  });
  void test("store links sit above socials in the side column, socials pinned to its bottom (#467)", () => {
    const sideAt = footer.indexOf('testID="big-footer-side-column"');
    const sideBlock = footer.slice(sideAt);
    const storeAt = sideBlock.indexOf("<StyledBigFooterStoreAnchor");
    const socialAt = sideBlock.indexOf("<StyledBigFooterSocialAnchor");
    assert.ok(storeAt !== -1, "store links render inside the side column");
    assert.ok(socialAt > storeAt, "social row renders below the store links");
    const tagStart = footer.lastIndexOf("<Col", sideAt);
    const openingTag = footer.slice(tagStart, footer.indexOf(">", sideAt));
    assert.ok(
      openingTag.includes("between"),
      "the side column pins its social row to the bottom via space-between (Col's between)",
    );
  });
  void test("the side column renders only when it has content (#467)", () => {
    assert.match(footer, /storeLinks\.length > 0 \|\| socialLinks\.length > 0 \?/);
  });
});
void describe("bigFooterStoreBadges", () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
  function readCode(rel: string) {
    return readFileSync(join(root, rel), "utf8")
      .replaceAll(/\/\*[\s\S]*?\*\//g, "")
      .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
  }
  const footer = readCode("src/widgets/content/BigFooter.tsx");
  const appStoreBadge = readCode("src/icons/AppStoreBadge.tsx");
  const googlePlayBadge = readCode("src/icons/GooglePlayBadge.tsx");
  void test("BigFooterStoreLink requires the store discriminator (#466)", () => {
    assert.match(footer, /export type BigFooterStore = "app-store" \| "google-play";/);
    assert.match(footer, /store: BigFooterStore;/);
    const fixtures = readCode("src/pages/shared/fixtures.ts");
    assert.match(fixtures, /store: "app-store"/);
    assert.match(fixtures, /store: "google-play"/);
  });
  void test("each store value maps to its matching badge component (#466)", () => {
    assert.match(footer, /"app-store": AppStoreBadge/);
    assert.match(footer, /"google-play": GooglePlayBadge/);
    assert.match(footer, /const Badge = STORE_BADGES\[link\.store\];/);
    assert.match(footer, /<Badge \/>/);
    // The badge renders INSIDE its anchor: the SSR harness's
    // react-native-svg stub renders no badge artwork, so the
    // nesting is pinned here at source level — the same pattern
    // icons.test.ts uses for glyph rendering (#246).
    assert.match(
      footer,
      /<StyledBigFooterStoreAnchor[\s\S]*?<Badge \/>\s*<\/StyledBigFooterStoreAnchor>/,
    );
  });
  void test("the badges are bundled SVG artwork at the stores' required sizes (#466)", () => {
    // Apple's badge: 120x40 minimum, black field, white border,
    // Apple logo, and the two-line lockup.
    assert.match(appStoreBadge, /export function AppStoreBadge\(\)/);
    assert.match(appStoreBadge, /APP_STORE_BADGE_WIDTH = 120/);
    assert.match(appStoreBadge, /APP_STORE_BADGE_HEIGHT = 40/);
    assert.match(appStoreBadge, /viewBox="0 0 120 40"/);
    assert.match(appStoreBadge, /fill="#000000" stroke="#ffffff"/);
    assert.ok(appStoreBadge.includes("Download on the"), "Apple badge carries its lockup line");
    assert.ok(appStoreBadge.includes("App Store"), "Apple badge names the App Store");
    assert.match(appStoreBadge, /from "react-native-svg"/);
    // Google's badge: 155x46 generic badge, black field, white
    // border, the multicolor Play triangle, and its lockup.
    assert.match(googlePlayBadge, /export function GooglePlayBadge\(\)/);
    assert.match(googlePlayBadge, /GOOGLE_PLAY_BADGE_WIDTH = 155/);
    assert.match(googlePlayBadge, /GOOGLE_PLAY_BADGE_HEIGHT = 46/);
    assert.match(googlePlayBadge, /viewBox="0 0 155 46"/);
    assert.match(googlePlayBadge, /fill="#000000" stroke="#ffffff"/);
    for (const color of ["#00d2ff", "#00f076", "#ffce00", "#ff3a44"]) {
      assert.ok(googlePlayBadge.includes(color), `Play triangle carries its ${color} segment`);
    }
    assert.ok(googlePlayBadge.includes("GET IT ON"), "Google badge carries its lockup line");
    assert.ok(googlePlayBadge.includes("Google Play"), "Google badge names Google Play");
    assert.match(googlePlayBadge, /from "react-native-svg"/);
  });
  void test("a store link is a real anchor with href and the label as its accessible name (#466)", () => {
    assert.match(footer, /<StyledBigFooterStoreAnchor/);
    assert.match(footer, /accessibilityRole: "link",\s*accessibilityLabel: link\.label/);
    assert.match(footer, /href=\{link\.href\}/);
    assert.ok(!footer.includes('<Button'), "no plain text Button renders a store link (#466)");
    assert.match(footer, /storeLinks\.length > 0 \? \(/);
  });
  let runtimePromise: Promise<TestRuntime> | undefined;
  function loadRuntime(): Promise<TestRuntime> {
    runtimePromise ??= (async () => {
      const reactModule = await import("react");
      const React = reactModule.default as unknown;
      const serverModule = (await import("react-dom/server")) as Record<string, unknown>;
      const renderToString = serverModule.renderToString as TestRuntime["renderToString"];
      const tamaguiModule: Record<string, unknown> = await import("tamagui");
      const configModule = (await import("../../../dist/tamagui.config.js")) as Record<string, unknown>;
      const themes = (await import("../../../dist/themes/index.js")) as Record<string, unknown>;
      const footerModule = (await import("../../../dist/widgets/content/BigFooter.js")) as Record<string, unknown>;
      return {
        React,
        renderToString,
        TamaguiProvider: tamaguiModule.TamaguiProvider as TestComponent,
        createTamaguiConfig: configModule.createTamaguiConfig as TestRuntime["createTamaguiConfig"],
        baseTheme: themes.baseTheme ?? configModule.baseTheme,
        BigFooter: footerModule.BigFooter as TestComponent,
        BigFooterShell: footerModule.BigFooterShell as TestComponent,
        VoiceProvider: undefined as unknown as TestComponent,
        fixtureVoice: undefined,
      };
    })();
    return runtimePromise;
  }
  const baseFooter = {
    brand: {
      label: "Eciperay",
      href: "/",
    },
    columns: [],
    socialLinks: [],
  };
  void test("SSR: each store link renders as an anchor with its href and accessible name (#466)", async () => {
    const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme, BigFooter } =
      await loadRuntime();
    const config = createTamaguiConfig(baseTheme);
    const html = renderToString(
      <TamaguiProvider config={config} defaultTheme="light">
        <BigFooter
          footer={{
            ...baseFooter,
            storeLinks: [
              {
                label: "Download on the App Store",
                href: "/app-store",
                store: "app-store",
              },
              {
                label: "Get it on Google Play",
                href: "/google-play",
                store: "google-play",
              },
            ],
          }}
        />
      </TamaguiProvider>,
    );
    for (const [label, href] of [
      ["Download on the App Store", "/app-store"],
      ["Get it on Google Play", "/google-play"],
    ] as const) {
      const anchor = new RegExp(`<a [^>]*href="${href}"[^>]*>`).exec(html)?.[0];
      assert.ok(anchor, `the ${label} store link is an anchor to ${href}`);
      assert.ok(
        anchor.includes(`aria-label="${label}"`),
        `the ${label} anchor carries the label as its accessible name`,
      );
    }
  });
  void test("SSR: an empty storeLinks array renders no store section (#466)", async () => {
    const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme, BigFooter } =
      await loadRuntime();
    const config = createTamaguiConfig(baseTheme);
    const html = renderToString(
      <TamaguiProvider config={config} defaultTheme="light">
        <BigFooter
          footer={{
            ...baseFooter,
            storeLinks: [],
          }}
        />
      </TamaguiProvider>,
    );
    assert.ok(!html.includes("/app-store"), "no App Store link renders");
    assert.ok(!html.includes("/google-play"), "no Google Play link renders");
    assert.ok(!html.includes("Download on the App Store"), "no App Store badge renders");
    assert.ok(!html.includes("Get it on Google Play"), "no Google Play badge renders");
  });
});
void test("the shell renders the full AppTopBar from header data (#857) and the footer uses the footerBackground token", () => {
  assert.match(bigFooter, /export type BigFooterShellHeader = \{/);
  assert.match(bigFooter, /header\?: BigFooterShellHeader \| undefined;/);
  assert.match(bigFooter, /<AppTopBar/);
  assert.match(bigFooter, /backgroundColor="\$footerBackground"/);
  assert.ok(
    !bigFooter.includes('backgroundColor="$primary"'),
    "BigFooter consumes the footerBackground semantic token, not the raw primary token (#857)",
  );
});
