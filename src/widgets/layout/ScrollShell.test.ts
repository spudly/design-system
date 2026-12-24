/**
 * Contract test for ScrollShell (spudly/design-system#119), the
 * scrolling page shell: a surface-painted full-height frame whose
 * single ScrollRegion holds the page's blocks in an inset column
 * with the standard separation rhythm.
 *
 * The public recipe surface hand-rolled this shell as a styled
 * YStack around its ScrollView — styling a page may not apply
 * itself under #119 — so the shell is a component here and the
 * page composes it. The paint is contractual: the page's own
 * surface paint is what its sections sit on inside the host's
 * frame. Since #741 the surface frame is inlined in the shell
 * itself (the retired ScreenShell's #547 platform split, carried
 * below) instead of composed from a separate shell widget.
 *
 * Source scan plus a dist export check, like the other component
 * contract tests. The dist import needs the harness's
 * react-native-svg stub registered first, so this file imports
 * registerSvgStub.ts before anything else.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readRepoFile } from "../../../test/sourceRead.js";

const scrollShellSource = readRepoFile("src/widgets/layout/ScrollShell.tsx");

const scrollShellCode = scrollShellSource
  .replaceAll(/\/\*[\s\S]*?\*\//g, "")
  .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");

void test("ScrollShell is exported from the built internal components barrel", async () => {
  const dist = (await import("../../../dist/widgets/layout/ScrollShell.js")) as Record<string, unknown>;
  assert.equal(
    typeof dist.ScrollShell,
    "function",
    "ScrollShell must be exported from the internal components barrel",
  );
});

void test("ScrollShellProps is a type-only export from the built components barrel", () => {
  const types = readRepoFile("dist/widgets/layout/ScrollShell.d.ts");
  assert.match(types, /ScrollShellProps/);
});

void test("ScrollShell paints the surface and scrolls its inset column through ScrollRegion", () => {
  assert.match(
    scrollShellCode,
    /export type ScrollShellProps = \{\s+measure\?: "reading" \| "page";\s+children: ReactNode;\s+\};/,
  );
  // The frame is inlined (#741): the shell renders the retired
  // ScreenShell's surface column itself, with its #547 platform
  // split — the web branch grows only, the native branch keeps
  // flex: 1's grow/shrink translation.
  assert.match(scrollShellCode, /if \(isWeb\) \{/);
  assert.match(scrollShellCode, /<Col grow backgroundColor="\$surface">/);
  assert.match(scrollShellCode, /<Col grow shrink backgroundColor="\$surface">/);
  assert.equal(
    scrollShellCode.split("<ScrollRegion>").length - 1,
    1,
    "exactly one scroll region: the shell's single scroll",
  );
  assert.match(scrollShellCode, /<Col\s+width="100%"/);
  assert.match(scrollShellCode, /p="l"\s+gap="l"/);
  assert.ok(!scrollShellCode.includes("lineHeight"), "the shell must not set lineHeight");
});

void test("ScrollShell caps and centers its column at the public column width (#473)", () => {
  // The cap moved here from the retired PublicFrameLayout: the
  // shell's column is at most 768px wide and centered, so the
  // public recipe sections keep their measure on desktop while
  // the footer (BigFooterShell's, outside this column) stays
  // uncapped.
  assert.match(scrollShellCode, /SCROLL_SHELL_COLUMN_MAX_WIDTH = 768/);
  assert.match(scrollShellCode, /SCROLL_SHELL_PAGE_MAX_WIDTH = 1200/);
  assert.match(
    scrollShellCode,
    /maxWidth=\{measure === "page" \? SCROLL_SHELL_PAGE_MAX_WIDTH : SCROLL_SHELL_COLUMN_MAX_WIDTH\}/,
    "the reading measure keeps the 768 cap; the page measure takes the 1200 cap (#974)",
  );
  assert.match(scrollShellCode, /alignSelf="center"/);
});
