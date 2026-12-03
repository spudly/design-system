/**
 * Contract test for PageContentColumn and FullBleed
 * (spudly/design-system#628): the centered 1200px desktop
 * content column and its full-bleed breakout companion.
 *
 * The pins hold the approved plan (Stephen, 2026-11-14, as
 * amended): the column caps at 1200px and centers on web, is
 * a pass-through on native, and owns no padding; the breakout
 * escapes via calc(50% - 50vw) negative margins on web and is
 * a no-op on native; BigFooterShell wraps its content child
 * in the column while the Big Footer stays a direct
 * full-width child of the shell (#547 two-children model);
 * AppTopBar constrains its content through the same column.
 *
 * Source-regex contract style, following ScrollShell.test.ts
 * and CenteredText.test.ts: comments are stripped before
 * matching, so every pin must hold in code, not prose.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../..");

function readCode(rel: string): string {
  return readFileSync(join(root, rel), "utf8")
    .replaceAll(/\/\*[\s\S]*?\*\//g, "")
    .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
}

const column = readCode("src/widgets/layout/PageContentColumn.tsx");
const bigFooter = readCode("src/widgets/content/BigFooter.tsx");
const appTopBar = readCode("src/widgets/layout/AppTopBar.tsx");

void test("the column width is the named 1200 constant (#628, Stephen's amendment)", () => {
  assert.match(column, /export const PAGE_CONTENT_MAX_WIDTH = 1200;/);
  assert.match(column, /maxWidth=\{PAGE_CONTENT_MAX_WIDTH\}/);
});

void test("on web the column is full-width, capped, and centered", () => {
  assert.match(column, /width="100%"/);
  assert.match(column, /alignSelf="center"/);
});

void test("the column owns no padding (#628: no new padding token)", () => {
  assert.ok(!column.includes('padding'), "PageContentColumn must not set any padding");
});

void test("on native the column is a plain full-width pass-through stack", () => {
  const nativeBranch = column.indexOf("if (!isWeb)");
  assert.ok(nativeBranch !== -1, "PageContentColumn handles native explicitly");
  const nativeBlock = column.slice(nativeBranch, column.indexOf("return (", nativeBranch));
  assert.match(nativeBlock, /<Col width="100%">\{children\}<\/Col>/);
  assert.ok(!nativeBlock.includes("maxWidth"), "the native stack carries no maxWidth");
});

void test("PageContentColumn is internal — not exported from any barrel (#298)", () => {
  const barrel = readCode("src/widgets/index.ts");
  assert.ok(
    !barrel.includes("PageContentColumn"),
    "PageContentColumn must not be exported from src/widgets/index.ts",
  );
  assert.ok(!barrel.includes("FullBleed"), "FullBleed must not be exported from the barrel");
});

void test("FullBleed breaks out with calc(50% - 50vw) margins on web", () => {
  assert.match(column, /marginLeft: "calc\(50% - 50vw\)"/);
  assert.match(column, /marginRight: "calc\(50% - 50vw\)"/);
});

void test("FullBleed is a pass-through on native", () => {
  const fullBleedAt = column.indexOf("export function FullBleed");
  assert.ok(fullBleedAt !== -1, "FullBleed is defined");
  const fullBleedBlock = column.slice(fullBleedAt);
  assert.match(fullBleedBlock, /if \(!isWeb\) \{\s*return <Col>\{children\}<\/Col>;/);
});

void test("BigFooterShell wraps web content in the column; the footer is NOT inside it", () => {
  assert.match(
    bigFooter,
    /import \{ PageContentColumn \} from "\.\.\/layout\/PageContentColumn\.js";/,
  );
  // With a footer: content wrapped in the column inside the
  // growing content region (#857), footer a direct sibling after
  // that region — the #547 two-children model preserved.
  assert.match(
    bigFooter,
    /<PageContentColumn>\s*\{headerNode\}\s*\{children\}\s*<\/PageContentColumn>\s*<\/Col>\s*<BigFooter footer=\{footer\} \/>/,
  );
  // Without footer data: the content is still wrapped, so
  // footerless pages get the column on desktop too. Since
  // #971 the branch's root also carries the viewport minimum
  // and the $background paint, so the page background covers
  // the full viewport even without a footer.
  assert.match(
    bigFooter,
    /if \(!footer\) \{\s*return \(\s*<Col grow position="relative" minHeight=\{\{ default: "100%", web: "100dvh" \}\} backgroundColor="\$background">\s*<PageContentColumn>\s*\{headerNode\}\s*\{children\}\s*<\/PageContentColumn>/,
  );
  assert.equal(
    (bigFooter.match(/<BigFooter footer=\{footer\} \/>/g) ?? []).length,
    2,
    "the shell renders BigFooter once per web branch (default + #729 overlay), outside the column",
  );
});

void test("AppTopBar constrains its content through the same column", () => {
  assert.match(appTopBar, /import \{ PageContentColumn \} from "\.\/PageContentColumn\.js";/);
  assert.match(appTopBar, /<PageContentColumn>\s*<Row/);
  assert.match(appTopBar, /<\/Row>\s*<\/PageContentColumn>/);
});
