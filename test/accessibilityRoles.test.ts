/**
 * Regression test for spudly/eciperay#156 (Android crash on the Profile
 * screen):
 * `JSApplicationIllegalArgumentException: Invalid accessibility role
 * value: "status"` from a view managed by `RCTView`.
 *
 * `status` is a web ARIA live-region role. React Native's
 * `accessibilityRole` accepts only its own role set, and Android's view
 * manager throws when any other value reaches a native view. Four
 * components passed ARIA roles as `accessibilityRole` (Alert,
 * Toast, SecretRevealPanel — all `"status"`), and the
 * same defect class existed in Avatar (`"img"`) and in NumberStepper /
 * ColorPickerField (`"group"`).
 *
 * The contract now: every `accessibilityRole` literal in `src/` is a
 * member of React Native's supported set (the `AccessibilityRole` union
 * in react-native's ViewAccessibility types). ARIA-only semantics go
 * through the platform split in `src/widgets/accessibility.ts`:
 * the web `role` prop on web, `accessibilityLiveRegion` on native.
 *
 * This is a source scan, not a render test: the crash happens in the
 * Android view manager, which no JS renderer in this repo exercises, and
 * the invariant is a per-literal property of the source. The scan fails
 * loudly (rather than passing vacuously) if an `accessibilityRole` ever
 * appears in a form it cannot extract literals from.
 *
 * A small set of files is excluded from the literal scan, by design
 * (#235, extended in #237): `src/widgets/accessibility.ts`
 * implements `platformAccessibilityProps`, the generic RN->ARIA
 * translator whose whole job is handling this prop non-literally,
 * and the DS primitives/wrappers that destructure a caller's role
 * and forward it through that translator (Button and Text from
 * #235; ProgressBar, TextLink, OptionCard, TextField, TextAreaField,
 * and CheckboxField from #237, and Alert once it began destructuring
 * caller props the same way — see TRANSLATOR_FILES below). A
 * dedicated test below pins that every excluded file routes through
 * the translator, so the exclusion cannot become a hole a bare
 * computed role could slip through.
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { readRepoFile } from "./sourceRead.js";

const srcDir = join(dirname(fileURLToPath(import.meta.url)), "..", "src");

/** React Native's supported `accessibilityRole` values (AccessibilityRole). */
const REACT_NATIVE_ACCESSIBILITY_ROLES = new Set([
  "none",
  "button",
  "togglebutton",
  "link",
  "search",
  "image",
  "keyboardkey",
  "text",
  "adjustable",
  "imagebutton",
  "header",
  "summary",
  "alert",
  "checkbox",
  "combobox",
  "menu",
  "menubar",
  "menuitem",
  "progressbar",
  "radio",
  "radiogroup",
  "scrollbar",
  "spinbutton",
  "switch",
  "tab",
  "tabbar",
  "tablist",
  "timer",
  "list",
  "toolbar",
]);

/**
 * Remove block comments and full-line `//` comments. Doc comments
 * legitimately discuss the invalid values in prose ("`status` is not a
 * valid accessibilityRole…"); the crash vector is code, not prose, so
 * the scan runs on code only.
 */
function stripComments(source: string) {
  return source.replaceAll(/\/\*[\s\S]*?\*\//g, "").replaceAll(/^[ \t]*\/\/.*$/gm, "");
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(entry.name) &&
      !entry.name.endsWith(".test.ts") &&
      !entry.name.endsWith(".test.tsx")
      ? [path]
      : [];
  });
}

/**
 * Every `accessibilityRole` occurrence in one file, with the string
 * literals it hands over, from `accessibilityRole="x"`,
 * `accessibilityRole={"x"}` / `accessibilityRole={'x'}`,
 * `accessibilityRole={cond ? "x" : "y"}`, and the object form
 * `accessibilityRole: "x"`. An occurrence with NO extractable literals
 * (e.g. `accessibilityRole={role}`, a computed variable — the original
 * Alert crash pattern) is returned with an empty literal list so
 * the caller can reject it: silently skipping it would let exactly the
 * regression this test guards against pass unnoticed. Also returns how
 * many times `accessibilityRole` appears at all, so callers can assert
 * no occurrence went unmatched.
 */
function accessibilityRoleLiterals(source: string) {
  const occurrences = [];
  const pattern = /accessibilityRole\s*[=:]\s*(\{[^}]*\}|"[^"]*"|'[^']*')/g;
  for (const match of source.matchAll(pattern)) {
    const literals = [...match[1].matchAll(/["']([^"']+)["']/g)].map((literal) => literal[1]);
    occurrences.push({ expression: match[0], literals });
  }
  const total = (source.match(/accessibilityRole/g) ?? []).length;
  return { occurrences, total };
}

/**
 * Files that handle `accessibilityRole` generically — see header.
 * Button/Text joined in #235; the #237 wrappers (ProgressBar,
 * TextLink, OptionCard, TextField, TextAreaField, CheckboxField)
 * destructure a caller's role and forward it through the same
 * translator, so they are excluded on the same terms, and the
 * dedicated test below pins that every excluded file routes through
 * `platformAccessibilityProps`.
 */
const TRANSLATOR_FILES = new Set([
  join(srcDir, "widgets", "accessibility.ts"),
  join(srcDir, "widgets", "actions", "Button.tsx"),
  join(srcDir, "widgets", "data", "Text.tsx"),
  join(srcDir, "widgets", "feedback", "ProgressBar.tsx"),
  join(srcDir, "widgets", "actions", "TextLink.tsx"),
  join(srcDir, "widgets", "content", "OptionCard.tsx"),
  join(srcDir, "widgets", "form", "TextField.tsx"),
  join(srcDir, "widgets", "form", "TextAreaField.tsx"),
  // The shared hook the two fields' a11y wiring moved into in
  // #587 phase 3 — it is the file that now calls the translator.
  join(srcDir, "views", "shared", "useFieldA11y.ts"),
  join(srcDir, "widgets", "form", "CheckboxField.tsx"),
  join(srcDir, "widgets", "feedback", "Alert.tsx"),
  // Spinner joined with its determinate ring (#178): the ring
  // destructures a caller's role and forwards it through the same
  // translator, defaulting to "progressbar".
  join(srcDir, "widgets", "feedback", "Spinner.tsx"),
]);

void test("no component passes an accessibilityRole outside React Native's supported set", () => {
  const files = sourceFiles(srcDir).filter((file: string) => !TRANSLATOR_FILES.has(file));
  assert.ok(files.length > 0, "scan must find source files");

  let checked = 0;
  for (const file of files) {
    const source = stripComments(readFileSync(file, "utf8"));
    const { occurrences, total } = accessibilityRoleLiterals(source);
    assert.equal(
      occurrences.length,
      total,
      `${file}: every accessibilityRole occurrence must be in a form this scan understands`,
    );
    for (const { expression, literals } of occurrences) {
      assert.ok(
        literals.length > 0,
        `${file}: ${expression} hands accessibilityRole a value this scan cannot read (computed variable or unsupported form); spell the role as a string literal so it can be pinned against React Native's supported set`,
      );
      for (const value of literals) {
        checked += 1;
        assert.ok(
          REACT_NATIVE_ACCESSIBILITY_ROLES.has(value),
          `${file}: accessibilityRole="${value}" is not a React Native role and will crash Android (spudly/eciperay#156); use the platform split in src/widgets/accessibility.ts for ARIA-only roles`,
        );
      }
    }
  }
  assert.ok(checked > 0, "scan must find at least one accessibilityRole literal");
});

void test("the excluded translator/forwarder files route through platformAccessibilityProps (#235)", () => {
  for (const file of TRANSLATOR_FILES) {
    const source = stripComments(readFileSync(file, "utf8"));
    // TextField/TextAreaField route through the shared
    // useFieldA11y hook since #587 phase 3 — the hook is the
    // file that calls the translator on their behalf.
    const routesThroughTranslator =
      source.includes("platformAccessibilityProps") || source.includes("useFieldA11y(");
    assert.ok(
      routesThroughTranslator,
      `${file}: excluded from the literal scan only because it routes accessibility props through platformAccessibilityProps`,
    );
  }
  const translator = stripComments(readRepoFile("src/widgets/accessibility.ts"));
  assert.match(
    translator,
    /export function platformAccessibilityProps/,
    "accessibility.ts must define the shared translator the forwarders use",
  );
});
