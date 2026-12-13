/**
 * Native test for the story-image platform split (#1047; #1032
 * tranche 10), filed under Stephen's #1032 native parity rule: a
 * platform-specific module carries a colocated `*.native.test.ts`.
 *
 * The split in one paragraph: Metro resolves ./storyImages.native.ts
 * ahead of ./storyImages.ts on native platforms, and a `.jpg` import
 * under Metro is a numeric asset handle, not the URL string the web
 * half exports — so the native half resolves every handle through
 * Image.resolveAssetSource and exports the resulting URI strings,
 * keeping the web half's exact export shape for consuming stories.
 *
 * What runs here: plain Node cannot load the native half (its
 * react-native import is Flow-typed and unparseable outside Metro,
 * the same constraint as the picker split in
 * src/widgets/form/nativePicker.native.test.ts), so the assertions
 * are source scans with comments stripped — they pin the load-bearing
 * contract: the export-name parity with the web half, every export
 * routed through the resolveAssetSource conversion, the empty-string
 * fallback when a handle does not resolve, and one `.jpg` import per
 * exported image.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode as codeOf } from "../test/sourceRead.js";

const nativeCode = codeOf("src/storyImages.native.ts");
const webCode = codeOf("src/storyImages.ts");

function exportNames(code: string): string[] {
  return [...code.matchAll(/export\s+const\s+(\w+)|export\s*\{\s*default\s+as\s+(\w+)/g)]
    .map((match) => match[1] ?? match[2] ?? "")
    .filter((name) => name !== "")
    .sort();
}

void test("the native half exports exactly the web half's image names", () => {
  assert.deepEqual(exportNames(nativeCode), exportNames(webCode));
  assert.ok(exportNames(nativeCode).length >= 12, "the story image set must not shrink silently");
});

void test("every native export resolves its asset handle through Image.resolveAssetSource", () => {
  assert.match(
    nativeCode,
    /Image\.resolveAssetSource\(file as unknown as ImageRequireSource\)\?\.uri \?\? ""/,
  );
  const routed = [...nativeCode.matchAll(/export\s+const\s+\w+\s*=\s*toUri\(\w+\);/g)];
  assert.equal(routed.length, exportNames(nativeCode).length);
});

void test("each exported image has exactly one .jpg import behind it", () => {
  const imports = [...nativeCode.matchAll(/from\s+"(\.\/assets\/storyImages\/\w+\.jpg)";/g)];
  assert.equal(imports.length, exportNames(nativeCode).length);
  const unique = new Set(imports.map((match) => match[1]));
  assert.equal(unique.size, imports.length, "no two exports may share one image file");
});
