/**
 * Native test for the picker platform split (#1023), filed under
 * Stephen's #1032 native parity rule: a platform-specific module
 * carries a colocated `*.native.test.ts`.
 *
 * The split in one paragraph: Metro resolves ./nativePicker.native.ts
 * ahead of ./nativePicker.ts on native platforms, and the native half
 * re-exports the Picker through the package's BARE specifier so the
 * package's own entry carries the React Native codegen registration
 * for AndroidDropdownPickerNativeComponent. Routing native through
 * the compiled `dist/module` entry (the web half's route, #1014)
 * bypasses that codegen integration and broke the RN bundle on the
 * #1021 release PR. The web half keeps the compiled entry because
 * the bare specifier's other entries are Flow-typed and unparseable
 * outside Metro.
 *
 * What runs here: the test harness (test/registerSvgStub.ts) redirects
 * BOTH picker specifiers to the inert stub in test/stubs/, so the
 * behavioral assertions pin that each half's Picker is exactly the
 * value its specifier resolves to — the re-export passes the resolved
 * module through untouched, Item included. The source scans pin the
 * specifier choice itself, which is the load-bearing half of the
 * contract (comments are stripped first, so prose cannot satisfy
 * them).
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { Picker as stubPicker } from "../../../test/stubs/reactNativePicker.js";
import { readCode as codeOf } from "../../../test/sourceRead.js";

const nativeCode = codeOf("src/widgets/form/nativePicker.native.ts");
const webCode = codeOf("src/widgets/form/nativePicker.ts");

void test("native half re-exports the Picker through the bare specifier (#1023)", () => {
  assert.match(
    nativeCode,
    /export\s*\{\s*Picker\s*\}\s*from\s*"@react-native-picker\/picker";/,
  );
  // The compiled entry is the web route only: reaching it from the
  // native half is the codegen bypass that broke the RN bundle.
  assert.doesNotMatch(nativeCode, /dist\/module/);
});

void test("web half keeps the compiled-entry route (#1014)", () => {
  assert.match(
    webCode,
    /from\s*"@react-native-picker\/picker\/dist\/module\/index\.js";/,
  );
});

void test("native half surfaces the resolved Picker untouched, Item included", async () => {
  const nativeModule = await import("./nativePicker.native.js");
  assert.equal(nativeModule.Picker, stubPicker);
  assert.equal(nativeModule.Picker.Item, stubPicker.Item);
});

void test("web half surfaces the same Picker shape as the native half", async () => {
  const webModule = await import("./nativePicker.js");
  assert.equal(webModule.Picker, stubPicker);
  assert.equal(webModule.Picker.Item, stubPicker.Item);
});
