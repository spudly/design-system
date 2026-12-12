/**
 * Disabled contract for SelectField (#801): follows the established
 * Slider/StarRatingInput disabled treatment — `disabled?: boolean`
 * defaulting false, root/control opacity 0.5, handlers guarded,
 * and the disabled state announced via accessibilityState /
 * aria-disabled as appropriate for the control.
 *
 * Platform-split contract (#991 rework, Stephen 2026-12-03):
 * web renders a native <select>; native renders the platform
 * Picker from @react-native-picker/picker. The Tamagui custom
 * overlay and its touch-adapted Sheet are gone.
 *
 * Source scan for the split, matching this repo's other component
 * contract tests (comments are stripped first so prose cannot
 * satisfy the patterns); the web half is also pinned behaviorally
 * by SSR renders against the built output at the bottom.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import type { ReactNode } from "react";

import { loadInternalDist } from "../../../test/internalDist.js";
import { readCode as codeOf } from "../../../test/sourceRead.js";
import { sentinelVoice, renderWithVoice } from "../../../test/ssrRuntime.js";
import * as widgetFallbacksVoice from "../../../test/widgetFallbacksVoiceShared.js";

const here = dirname(fileURLToPath(import.meta.url));

const code = codeOf("src/widgets/form/SelectField.tsx");
const nativePickerCode = codeOf("src/widgets/form/nativePicker.ts");
const nativePickerNativeCode = codeOf("src/widgets/form/nativePicker.native.ts");
const stories = codeOf("src/widgets/form/SelectField.stories.tsx");
void test("SelectField declares disabled defaulting false (#801)", () => {
  assert.match(code, /disabled\?: boolean/);
  assert.match(code, /disabled = false/);
});
void test("disabled passes to both platform controls, dimmed (#801)", () => {
  assert.match(code, /<select[\s\S]*?disabled=\{disabled\}/);
  assert.match(code, /enabled=\{!disabled\}/);
  assert.match(code, /opacity=\{disabled \? 0\.5 : 1\}/);
  assert.match(code, /opacity: disabled \? 0\.5 : 1/);
  assert.match(code, /aria-disabled=\{disabled \|\| undefined\}/);
});
void test("a disabled select never forwards a value change (#801)", () => {
  assert.match(code, /if \(disabled\) \{\s*return;/);
});
void test("SelectField has a Disabled story (#801)", () => {
  assert.match(stories, /export const Disabled/);
  assert.match(stories, /disabled: true/);
});

void test("web renders a native <select> with native <option> children (#991)", () => {
  assert.match(code, /if \(isWeb\)/);
  assert.match(code, /<select\s/);
  assert.match(code, /<option key=\{option\.value\} value=\{option\.value\}>/);
  assert.match(code, /onChange=\{\(event\) => \{\s*handleChange\(event\.target\.value\);/);
});
void test("the web placeholder is the empty-value disabled option (#991)", () => {
  assert.match(code, /<option value="" disabled>\s*\{resolvedPlaceholder\}/);
});
void test("native renders the platform Picker in dropdown mode (#991)", () => {
  assert.match(code, /import \{ Picker \} from ".\/nativePicker\.js";/);
  assert.match(code, /<Picker\s/);
  assert.match(code, /selectedValue=\{selectedValue\}/);
  assert.match(code, /mode="dropdown"/);
  assert.match(
    code,
    /<Picker\.Item key=\{option\.value\} label=\{option\.label\} value=\{option\.value\} \/>/,
  );
  assert.match(
    code,
    /const resolvedLabel = label\?\.trim\(\) \? label : voice\.selectField\.selectOptionLabel;/,
  );
  assert.match(
    code,
    /\.\.\.\(platformAccessibilityProps\(\{ accessibilityLabel: resolvedLabel \}\) as \{\s*accessibilityLabel: string;\s*\}\)/,
  );
});
void test("the picker is a declared dependency of the package (#991)", () => {
  const manifest = JSON.parse(readFileSync(join(here, "../../..", "package.json"), "utf8")) as {
    dependencies?: Record<string, string>;
  };
  assert.ok(
    manifest.dependencies?.["@react-native-picker/picker"],
    "@react-native-picker/picker must be a runtime dependency — host apps get the native picker through this package",
  );
});
void test("the picker is imported through its compiled ESM entry, never the bare specifier (#1014)", () => {
  // The bare "@react-native-picker/picker" specifier resolves to
  // Flow-typed source (its react-native entry) or to a CommonJS
  // entry that requires react-native's Flow-typed entry, so any
  // host loading this package's graph through Node or a web
  // bundler without a picker-specific alias fails every suite
  // with "SyntaxError: Unexpected token 'typeof'". The compiled
  // module entry is plain JavaScript; nativePicker.ts is the one
  // place that names it (see that module for the full account).
  assert.match(nativePickerCode, /from "@react-native-picker\/picker\/dist\/module\/index\.js";/);
  // Value imports of the bare specifier are the trap; a type-only
  // import is erased at build time and never reaches a host's
  // module graph, so it is not matched here. The one deliberate
  // exception is nativePicker.native.ts (#1023, pinned by the next
  // test): Metro alone selects `.native` files, and Metro is
  // exactly the resolver that must see the bare specifier.
  const bareValueImport = /import\s+(?!type\b)[^;]*?from\s+"@react-native-picker\/picker";/;
  assert.doesNotMatch(code, bareValueImport);
  assert.doesNotMatch(nativePickerCode, bareValueImport);
});

void test("the native half of the split imports the picker through the bare specifier (#1023)", () => {
  // #1015's compiled-entry routing broke the React Native bundle:
  // the native component spec loaded through dist/module bypasses
  // the picker's React Native codegen integration, so codegen
  // could not find the AndroidDropdownPickerNativeComponent config
  // and Metro bundling failed — only on the release PR, the one
  // place the RN bundle built. The `.native` variant is how Metro
  // is told to take the bare specifier instead (platform-extension
  // resolution, in src via apps/storybook-native/metro.config.js and in
  // dist via the emitted nativePicker.native.js); Node/web never
  // select it, so the #1014 guard above keeps its meaning there.
  assert.match(
    nativePickerNativeCode,
    /export\s*\{\s*Picker\s*\}\s*from\s+"@react-native-picker\/picker";/,
  );
  assert.doesNotMatch(nativePickerNativeCode, /dist\/module\/index\.js/);
});

void test("the built nativePicker module resolves a Picker with an Item (#1014)", async () => {
  // Runtime guard on the shipped output, replacing the earlier
  // dist directory-enumeration scan: enumerating/reading built
  // files in a test violates this repo's no-source-reads-in-tests
  // rule (#733/#772), so the guard is behavioral instead — load
  // the built nativePicker module (the one module that names the
  // picker entry, pinned by the source test above) and assert the
  // Picker it re-exports actually resolves with its Item part.
  const mod = (await import("../../../dist/widgets/form/nativePicker.js")) as {
    Picker?: { Item?: unknown };
  };
  assert.equal(
    typeof mod.Picker,
    "function",
    "the built nativePicker module must resolve a Picker component",
  );
  assert.equal(
    typeof mod.Picker?.Item,
    "function",
    "the resolved Picker must carry its Item component",
  );
});

void test("the Tamagui overlay and touch Sheet are gone (#991)", () => {
  assert.doesNotMatch(code, /TamaguiSelect/);
  assert.doesNotMatch(code, /<Adapt/);
  assert.doesNotMatch(code, /<Sheet/);
  assert.doesNotMatch(code, /Sheet\.Container/);
});
void test("the field chrome survives the split on both platforms (#991)", () => {
  assert.match(code, /backgroundColor: "\$fieldBackground"/);
  assert.match(code, /borderColor: "\$textMuted"/);
  assert.match(code, /themeColor\(theme\.fieldBackground/);
  assert.match(code, /fontSize: tokens\.typography\.fontSize\.md/);
  assert.match(code, /minHeight: 44/);
});

// Runtime (SSR, against the built output): the web branch is the
// one Node renders (isWeb is true there), so the native <select>
// contract is asserted on real markup, not only on source shape.
type TestComponent = (props: Record<string, unknown>) => ReactNode;

async function renderSelect(props: Record<string, unknown>): Promise<string> {
  const { renderToString } = (await import("react-dom/server")) as {
    renderToString: (element: ReactNode) => string;
  };
  const { TamaguiProvider } = (await import("tamagui")) as Record<string, TestComponent>;
  const { VoiceProvider } = (await import("../../../dist/voice/index.js")) as Record<
    string,
    TestComponent
  >;
  const { fixtureVoice } = (await import("../../../dist/voice/fixtures.js")) as {
    fixtureVoice: unknown;
  };
  const dist = (await loadInternalDist()) as unknown as {
    SelectField: TestComponent;
    createTamaguiConfig: (theme: never) => never;
    eciperayTheme: never;
  };
  const Field = dist.SelectField;
  return renderToString(
    <TamaguiProvider config={dist.createTamaguiConfig(dist.eciperayTheme)} defaultTheme="light">
      <VoiceProvider voice={fixtureVoice}>{<Field {...props} />}</VoiceProvider>
    </TamaguiProvider>,
  );
}

const statusOptions = [
  { value: "draft", label: "Draft" },
  { value: "evolving", label: "Evolving" },
  { value: "final", label: "Final" },
];

void test("SSR: web SelectField renders a native <select> with its options (#991)", async () => {
  const html = await renderSelect({
    id: "status-field",
    label: "Recipe status",
    options: statusOptions,
    value: "evolving",
  });
  assert.match(html, /<select[^>]*id="status-field"/);
  assert.match(html, /<option value="draft">Draft<\/option>/);
  assert.match(html, /<option value="evolving"[^>]*>Evolving<\/option>/);
  assert.ok(html.includes('for="status-field"'), "the label must associate via htmlFor");
});
void test("SSR: an unchosen web SelectField shows the placeholder as its option (#991)", async () => {
  const html = await renderSelect({
    id: "meal-field",
    options: statusOptions,
    value: "",
    placeholder: "Choose a status…",
  });
  assert.match(html, /<option value=""[^>]*>Choose a status…<\/option>/);
});
void test("SSR: disabled and error states reach the native <select> (#991)", async () => {
  const html = await renderSelect({
    id: "status-field",
    options: statusOptions,
    value: "draft",
    disabled: true,
    error: "Please choose a status.",
  });
  assert.match(html, /<select[^>]*disabled=""/);
  assert.match(html, /<select[^>]*aria-invalid="true"/);
  assert.match(html, /<select[^>]*aria-describedby="status-field-error"/);
  assert.ok(html.includes("Please choose a status."), "the error renders through FieldError");
});

void test("form-field fallbacks render from the voice object", async () => {
  const { loadRuntime, noop } = widgetFallbacksVoice;
  const {
    h,
    CheckboxSelectList,
    SelectField,
    ColorPickerField,
    StarRatingInput,
    fixtureVoice,
  } = await loadRuntime();

  const listVoice = sentinelVoice(fixtureVoice, "checkboxSelectList", {
    emptyMessage: "SENT empty message",
  });
  const list = await renderWithVoice(
    h(CheckboxSelectList, { items: [], selectedIds: [], onToggle: noop }),
    listVoice,
  );
  assert.ok(list.includes("SENT empty message"), "the empty message renders from the voice object");

  const selectVoice = sentinelVoice(fixtureVoice, "selectField", {
    placeholder: "SENT select placeholder",
  });
  const select = await renderWithVoice(
    h(SelectField, { options: [{ value: "a", label: "Option A" }] }),
    selectVoice,
  );
  assert.ok(
    select.includes("SENT select placeholder"),
    "the select placeholder renders from the voice object",
  );

  const colorVoice = sentinelVoice(fixtureVoice, "colorPickerField", {
    chooseColorLabel: "SENT choose a color",
    selectColorLabel: (color: string) => `SENT pick ${color}`,
  });
  const color = await renderWithVoice(
    h(ColorPickerField, { colors: ["orange", "gray"] }),
    colorVoice,
  );
  assert.ok(
    color.includes("SENT choose a color"),
    "the choose-color name renders from the voice object",
  );
  assert.ok(
    color.includes("SENT pick orange"),
    "the per-color name renders through the voice formatter",
  );

  const starVoice = sentinelVoice(fixtureVoice, "starRatingInput", {
    label: "SENT star rating",
    ratedLabel: (value: number) => `SENT rated ${value}`,
    rateLabel: (star: number) => `SENT rate ${star}`,
  });
  const rated = await renderWithVoice(
    h(StarRatingInput, { value: 3, onChange: noop, readOnly: true }),
    starVoice,
  );
  assert.ok(rated.includes("SENT rated 3"), "the rated name renders through the voice formatter");
  const stars = await renderWithVoice(h(StarRatingInput, { value: 0, onChange: noop }), starVoice);
  assert.ok(stars.includes("SENT star rating"), "the group name renders from the voice object");
  assert.ok(stars.includes("SENT rate 4"), "the per-star name renders through the voice formatter");

});
