/* eslint-disable max-lines -- one test suite per module; its cases share fixtures and helpers and read as a single spec (#902 T4) */
/**
 * Landmark test for the legal page
 * (spudly/design-system#366; frame components retired by #473).
 *
 * The retired web layouts rendered real `<header>`, `<main>`,
 * and `<footer>` elements; their DS replacements rendered none,
 * so screen-reader users could not navigate the public surfaces
 * by landmark. The fix gives the page landmark
 * semantics on web through the shared accessibility translation
 * in src/widgets/accessibility.ts (the #256 pattern):
 *
 * - LegalDocumentPage's header row — `banner`
 * - LegalDocumentPage's document column — `main`
 * - BigFooter — `contentinfo`
 *
 * `banner`, `main`, and `contentinfo` are ARIA-only roles: they
 * are not members of React Native's `accessibilityRole` set, so
 * they go through the web `role` prop via the platform-split
 * constants (`bannerRoleProps` / `mainRoleProps` /
 * `contentInfoRoleProps`), which are empty on native — native
 * is unaffected.
 *
 * Duplicate-landmark care: each composed surface must render
 * exactly one banner, one main, and one contentinfo.
 * LegalDocumentPage (ScreenContainer + its inline header row +
 * its document column, with BigFooter through BigFooterShell) is
 * the outermost chrome on its surface, so it owns its
 * landmarks; no inner page component adds landmarks of its own
 * (pinned by the source scan below).
 *
 * PublicRecipePage (#473): the retired PublicPageFrame's layout
 * owned this surface's `main`; with the frame gone the page is
 * the outermost chrome, so the page owns `main` — every state
 * (ready, loading, not-found, unavailable) renders its content
 * inside exactly one `main`, with BigFooter (`contentinfo`)
 * outside it. The SSR tests below cover each state.
 *
 * #757 merged PublicRecipePage into RecipeDetailPage: the
 * merged page owns `main` on the states that keep the public
 * treatment — the guest ready form and the notFound /
 * unavailable message states render inside MainLandmark, with
 * the footer outside it (the SSR tests below). The unified
 * loading state is the owner form's skeleton composition
 * (the page's inlined frame carries no landmark — the signed-in
 * app shell owns landmarks there), so the retired page's
 * loading-state landmark test does not carry over.
 */
import "./registerSvgStub.js";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import type { ReactNode } from "react";

import { loadInternalDist } from "./internalDist.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
function readCode(rel: string) {
  return readFileSync(join(root, rel), "utf8")
    .replaceAll(/\/\*[\s\S]*?\*\//g, "")
    .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
}
const a11y = readCode("src/widgets/accessibility.ts");
const publicFooter = readCode("src/widgets/content/BigFooter.tsx");
const legalPage = readCode("src/pages/eciperay/LegalDocumentPage.tsx");
void test("the shared translation exports web-only landmark props (#366)", () => {
  assert.match(
    a11y,
    /export const bannerRoleProps = isWeb \? \(\{ role: "banner" \} as const\) : \(\{\} as const\);/,
  );
  assert.match(
    a11y,
    /export const mainRoleProps = isWeb \? \(\{ role: "main" \} as const\) : \(\{\} as const\);/,
  );
  assert.match(
    a11y,
    /export const contentInfoRoleProps = isWeb \? \(\{ role: "contentinfo" \} as const\) : \(\{\} as const\);/,
  );
  // Landmarks must never go through accessibilityRole: banner /
  // main / contentinfo are not RN roles and would crash Android
  // (the accessibilityRoles scan pins that invariant globally).
  for (const code of [legalPage]) {
    assert.ok(
      !code.includes("accessibilityRole"),
      "landmarks use the web role prop, not accessibilityRole",
    );
  }
});
void test("the legal page's composition carries its landmarks (#366)", () => {
  assert.match(legalPage, /\{\.\.\.bannerRoleProps\}/, "the header row is banner");
  assert.match(legalPage, /\{\.\.\.mainRoleProps\}/, "the document column is main");
  assert.match(
    publicFooter,
    /\{\.\.\.contentInfoRoleProps\}/,
    "BigFooter is the legal page contentinfo (#410)",
  );
});
void test("no other source file adds a landmark role — no duplicates inside the frames (#366)", () => {
  const srcDir = join(root, "src");
  const owners = new Set([
    join(srcDir, "widgets", "accessibility.ts"),
    join(srcDir, "widgets", "content", "BigFooter.tsx"),
    join(srcDir, "pages", "eciperay", "LegalDocumentPage.tsx"),
    // #473: MainLandmark owns the `main` role for the public
    // recipe surface now the frame page is retired.
    join(srcDir, "widgets", "layout", "MainLandmark.tsx"),
  ]);
  function files(dir: string): string[] {
    return readdirSync(dir, {
      withFileTypes: true,
    }).flatMap((entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return files(path);
      return /\.tsx?$/.test(entry.name) &&
        !entry.name.endsWith(".test.ts") &&
        !entry.name.endsWith(".test.tsx")
        ? [path]
        : [];
    });
  }
  for (const file of files(srcDir)) {
    if (owners.has(file)) continue;
    const code = readCode(file.slice(root.length + 1));
    assert.ok(
      !/bannerRoleProps|mainRoleProps|contentInfoRoleProps|role:\s*"(banner|main|contentinfo)"|role="(banner|main|contentinfo)"/.test(
        code,
      ),
      `${file}: only the outermost frame components own landmarks — an inner component adding one would duplicate it inside the frame`,
    );
  }
});

// Runtime imports are lazy, like the other contract tests, so the
// source scans still run when the build output is missing.
type TestComponent = import("react").ComponentType<Record<string, unknown>>;

type Runtime = {
  React: typeof import("react");
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: TestComponent;
  createTamaguiConfig: (theme: unknown) => unknown;
  baseTheme: unknown;
  LegalDocumentPage: TestComponent;
  RecipeDetailPage: TestComponent;
  eciperayFooterFixture: unknown;
  BigFooter: TestComponent;
};

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const reactModule = await import("react");
    const React = reactModule.default;
    const { renderToString } = (await import("react-dom/server")) as {
      renderToString: Runtime["renderToString"];
    };
    const { TamaguiProvider } = (await import("tamagui")) as Record<string, unknown>;
    const dist: Record<string, unknown> = await loadInternalDist();
    const { LegalDocumentPage } = (await import("../dist/pages/eciperay/LegalDocumentPage.js")) as Record<string, unknown>;
    const { RecipeDetailPage } = (await import("../dist/pages/eciperay/RecipeDetailPage.js")) as Record<string, unknown>;
    const { eciperayFooterFixture } = (await import("../dist/pages/shared/fixtures.js")) as Record<string, unknown>;
    // BigFooter is internal (not in the components barrel, #410/#298):
    // load its dist module directly, like the icons module's tests do.
    const { BigFooter } = (await import("../dist/widgets/content/BigFooter.js")) as Record<string, unknown>;
    return {
      React,
      renderToString,
      TamaguiProvider: TamaguiProvider as TestComponent,
      createTamaguiConfig: dist.createTamaguiConfig as Runtime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      LegalDocumentPage: LegalDocumentPage as TestComponent,
      RecipeDetailPage: RecipeDetailPage as TestComponent,
      eciperayFooterFixture,
      BigFooter: BigFooter as TestComponent,
    };
  })();
  return runtimePromise;
}
async function renderToHtml(element: ReactNode): Promise<string> {
  const { React, renderToString, TamaguiProvider, createTamaguiConfig, baseTheme } =
    await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  // #539: compositions under test can contain voice-reading widgets
  // (the recipe page's overview panel); supply the fixture voice
  // the same way the whole-page-flow helper does.
  const { VoiceProvider } = (await import("../dist/voice/index.js")) as {
    VoiceProvider: TestComponent;
  };
  const { fixtureVoice } = (await import("../dist/voice/fixtures.js")) as {
    fixtureVoice: unknown;
  };
  const inner = React.createElement(VoiceProvider, { voice: fixtureVoice }, element);
  const html = renderToString(
    <TamaguiProvider config={config} defaultTheme="light">
      {inner}
    </TamaguiProvider>,
  );
  const styleEnd = html.lastIndexOf("</style>");
  return styleEnd === -1 ? html : html.slice(styleEnd + "</style>".length);
}
function countRole(html: string, role: string) {
  return (html.match(new RegExp(`role="${role}"`, "g")) ?? []).length;
}

/**
 * The content range of the rendered `main` element: from the end
 * of its opening tag to the start of its matching close tag,
 * found by balancing tags of the same name (the SSR tree is
 * well-formed and the landmark element is a `div` whose nested
 * children include same-tag elements). String order alone cannot
 * prove descendance — content sitting between main's close and
 * the footer would pass an order check — so the SSR tests assert
 * the fixture content's index falls inside this range.
 */
function mainContentRange(html: string) {
  const roleAt = html.indexOf('role="main"');
  assert.ok(roleAt !== -1, "a main landmark renders");
  const openStart = html.lastIndexOf("<", roleAt);
  const openEnd = html.indexOf(">", roleAt);
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- capture group 1 is required by the tag regex
  const tagName = /^<([a-zA-Z][\w-]*)/.exec(html.slice(openStart, openEnd))![1];
  const tagPattern = new RegExp(String.raw`</?${tagName}(?=[\s>])[^>]*>`, "g");
  tagPattern.lastIndex = openStart;
  let depth = 0;
  let match: RegExpExecArray | null;
  while ((match = tagPattern.exec(html)) !== null) {
    if (match[0].startsWith("</")) depth -= 1;
    else if (!match[0].endsWith("/>")) depth += 1;
    if (depth === 0)
      return {
        start: openEnd + 1,
        end: match.index,
      };
  }
  return null;
}
function assertLandmarks(html: string, insideMain: string) {
  assert.equal(countRole(html, "banner"), 1, "exactly one banner landmark");
  assert.equal(countRole(html, "main"), 1, "exactly one main landmark");
  assert.equal(countRole(html, "contentinfo"), 1, "exactly one contentinfo landmark");
  assert.ok(
    html.indexOf('role="banner"') < html.indexOf('role="main"') &&
      html.indexOf('role="main"') < html.indexOf('role="contentinfo"'),
    "landmarks render in banner / main / contentinfo order",
  );
  const range = mainContentRange(html);
  assert.ok(range, "the main element has a matching close tag");
  const contentAt = html.indexOf(insideMain);
  assert.ok(
    range.start <= contentAt && contentAt < range.end,
    "the content is a descendant of the main element, not merely after it in the string",
  );
}
const legalFixture = {
  title: "Privacy Policy",
  lastUpdated: "July 22, 2026",
  brandLabel: "Eciperay",
  brandHref: "/",
  signInLabel: "Sign in",
  signInHref: "/login",
  footer: {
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
        ],
      },
    ],
    storeLinks: [],
    socialLinks: [],
  },
  sections: [
    {
      title: "Information we collect",
      blocks: [
        {
          type: "paragraph",
          spans: [
            {
              type: "text",
              text: "Body text.",
            },
          ],
        },
      ],
    },
  ],
};
const recipeDetailPage = readCode("src/pages/eciperay/RecipeDetailPage.tsx");
void test("RecipeDetailPage carries its main landmark on its public states (#473, #757)", () => {
  // One MainLandmark per public-treatment branch: notFound,
  // unavailable, and the guest ready form. The role itself
  // lives in the MainLandmark component — the page spreads no
  // landmark props of its own. (The owner form and the unified
  // loading state compose the page's inlined frame, which
  // carries no landmark — see the file header.)
  const wraps = recipeDetailPage.match(/<MainLandmark>/g) ?? [];
  assert.equal(wraps.length, 3, "each public-treatment state renders its content inside main");
  assert.ok(
    !recipeDetailPage.includes("mainRoleProps"),
    "the landmark role is MainLandmark's, not the page's",
  );
});
void test("SSR: LegalDocumentPage renders exactly one banner, main, and contentinfo (#366)", async () => {
  const { LegalDocumentPage } = await loadRuntime();
  const html = await renderToHtml(<LegalDocumentPage {...legalFixture} />);
  assertLandmarks(html, "Body text.");
});
function assertGuestRecipeLandmarks(html: string, insideMain?: string) {
  assert.equal(countRole(html, "main"), 1, "exactly one main landmark");
  assert.equal(countRole(html, "contentinfo"), 1, "exactly one contentinfo landmark");
  assert.ok(
    html.indexOf('role="main"') < html.indexOf('role="contentinfo"'),
    "main renders before the footer contentinfo",
  );
  const range = mainContentRange(html);
  assert.ok(range, "the main element has a matching close tag");
  assert.ok(
    range.end < html.indexOf('role="contentinfo"'),
    "the footer is outside main, not nested inside it",
  );
  if (insideMain !== undefined) {
    const contentAt = html.indexOf(insideMain);
    assert.ok(
      range.start <= contentAt && contentAt < range.end,
      "the state content is a descendant of the main element",
    );
  }
}
const publicRecipeReadyFixture = {
  state: "ready",
  viewer: "signedOut",
  overview: {
    title: "Landmark Soup",
    servingsLabel: "4",
    tags: [],
  },
  ctas: {
    variant: "signedOut",
  },
  onSignUpPress: () => { /* noop */ },
  onClonePress: () => { /* noop */ },
  onGetAppPress: () => { /* noop */ },
  ingredients: {
    servings: 4,
    onServingsChange: () => { /* noop */ },
    scaleValue: "1",
    onScaleChange: () => { /* noop */ },
    ingredients: [
      {
        id: "salt",
        label: "1 tsp salt",
        isOptional: false,
        isMissing: false,
      },
    ],
    onIngredientPress: () => { /* noop */ },
    substitutions: [],
  },
  instructions: {
    instructions: [
      {
        id: "step-1",
        stepNumber: 1,
        body: "Stir everything together.",
      },
    ],
  },
};
void test("SSR: RecipeDetailPage guest state renders its content inside exactly one main, footer outside (#473)", async () => {
  const { RecipeDetailPage, eciperayFooterFixture } = await loadRuntime();
  const html = await renderToHtml(
    <RecipeDetailPage {...publicRecipeReadyFixture} footer={eciperayFooterFixture} />,
  );
  assertGuestRecipeLandmarks(html, "Landmark Soup");
});
void test("SSR: RecipeDetailPage not-found state renders its card inside exactly one main, footer outside (#473)", async () => {
  const { RecipeDetailPage, eciperayFooterFixture } = await loadRuntime();
  const html = await renderToHtml(
    <RecipeDetailPage state="notFound" footer={eciperayFooterFixture} />,
  );
  assertGuestRecipeLandmarks(html, "Recipe not found");
});
void test("SSR: RecipeDetailPage unavailable state renders its card inside exactly one main, footer outside (#473)", async () => {
  const { RecipeDetailPage, eciperayFooterFixture } = await loadRuntime();
  const html = await renderToHtml(
    <RecipeDetailPage state="unavailable" footer={eciperayFooterFixture} />,
  );
  assertGuestRecipeLandmarks(html, "Recipe unavailable");
});
