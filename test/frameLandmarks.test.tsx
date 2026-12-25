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
 *
 * RecipeDetailPage was removed to its host (#1231); its
 * landmark composition pins and SSR tests were removed with
 * it, leaving the shared landmark-translation and BigFooter
 * pins above.
 */
import "./registerSvgStub.js";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { collectFiles, readCode } from "./sourceRead.js";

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
