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
 * - LegalDocumentPage's header row — `banner` (the page was
 *   removed to its host, #1296; its composition pins were
 *   removed with it)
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
 * exactly one banner, one main, and one contentinfo; no inner
 * page component adds landmarks of its own (pinned by the
 * source scan below).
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
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import type { ReactNode } from "react";

import { collectFiles, readCode } from "./sourceRead.js";
import { publicRecipeReadyFixture } from "./pageFixtures.js";
import { loadSsrCore , renderSsr } from "./ssrRuntime.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const sourceFiles = (dir: string): string[] =>
  collectFiles(
    dir,
    (name) => /\.tsx?$/.test(name) && !name.endsWith(".test.ts") && !name.endsWith(".test.tsx"),
  );

const a11y = readCode("src/widgets/accessibility.ts");
const publicFooter = readCode("src/widgets/content/BigFooter.tsx");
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
});
await test("BigFooter's composition carries its contentinfo landmark (#366)", () => {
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
    // #473: MainLandmark owns the `main` role for the public
    // recipe surface now the frame page is retired.
    join(srcDir, "widgets", "layout", "MainLandmark.tsx"),
  ]);
  for (const file of sourceFiles(srcDir)) {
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
  RecipeDetailPage: TestComponent;
  eciperayFooterFixture: unknown;
  BigFooter: TestComponent;
};

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const { React, renderToString, TamaguiProvider, dist } = await loadSsrCore();
    const { RecipeDetailPage } =
      (await import("../dist/pages/eciperay/RecipeDetailPage.js")) as Record<string, unknown>;
    const { eciperayFooterFixture } = (await import("../dist/pages/shared/fixtures/eciperayFooterFixture.js")) as Record<
      string,
      unknown
    >;
    // BigFooter is internal (not in the components barrel, #410/#298):
    // load its dist module directly, like the icons module's tests do.
    const { BigFooter } = (await import("../dist/widgets/content/BigFooter.js")) as Record<
      string,
      unknown
    >;
    return {
      React,
      renderToString,
      TamaguiProvider: TamaguiProvider as TestComponent,
      createTamaguiConfig: dist.createTamaguiConfig as Runtime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      RecipeDetailPage: RecipeDetailPage as TestComponent,
      eciperayFooterFixture,
      BigFooter: BigFooter as TestComponent,
    };
  })();
  return runtimePromise;
}
async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { voice: true, stripStyle: true });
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
