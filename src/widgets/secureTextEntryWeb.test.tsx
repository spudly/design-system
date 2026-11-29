/**
 * Contract test for spudly/design-system#262 (found on the Eciperay
 * web surface as spudly/eciperay#292): `TextField` forwarded the
 * React Native prop `secureTextEntry` to Tamagui's `Input`, whose
 * web build destructures the prop out and discards it — it never
 * sets `type="password"`, so password fields on the DS auth pages
 * (SignInPage, SignUpPage, ResetPasswordPage) rendered as plain
 * text inputs and showed the password as typed.
 *
 * The contract now:
 * 1. `TextField` destructures `secureTextEntry` and `type` OUT of
 *    its rest props, so neither can reach the Tamagui input
 *    untranslated.
 * 2. On web, `secureTextEntry` becomes `type="password"`; a
 *    caller-supplied `type` wins over the translation. On native,
 *    `secureTextEntry` passes through unchanged and a
 *    caller-supplied `type` is forwarded alongside it — Tamagui's
 *    native Input translates `type="password"` to `secureTextEntry`
 *    when the RN prop itself is unset.
 * 3. Runtime (SSR, against the built output): a secure TextField
 *    renders `<input type="password">` with no `securetextentry`
 *    attribute in the DOM; a plain TextField does not render
 *    `type="password"`; an explicit caller `type` is preserved.
 */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import type { ReactNode } from "react";

import { loadInternalDist } from "../../test/internalDist.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
function readCode(rel: string) {
  return readFileSync(join(root, rel), "utf8")
    .replaceAll(/\/\*[\s\S]*?\*\//g, "")
    .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
}
const textField = readCode("src/widgets/form/TextField.tsx");
void test("TextField destructures secureTextEntry and type out of rest (#262)", () => {
  assert.match(textField, /secureTextEntry,/);
  assert.match(textField, /\n {2}type,/);
  assert.match(textField, /from "tamagui"/);
  assert.match(textField, /isWeb/);
});
void test("TextField translates secureTextEntry to type=password on web only (#262)", () => {
  assert.match(
    textField,
    /isWeb\s*\?\s*\{ type: type \?\? \(secureTextEntry \? "password" : undefined\) \}\s*:\s*\{ secureTextEntry, type \}/,
    "web must map secureTextEntry to type=password (caller type wins); native must pass secureTextEntry through and forward a caller-supplied type",
  );
  assert.match(textField, /\{\.\.\.secureProps\}/, "the translated props must reach the input");
});

// Runtime imports are lazy (inside the SSR tests) so the source-scan
// tests above still run and report when the build output is missing
// or broken, instead of the whole file failing at import time.
type TextFieldProps = { label: string; secureTextEntry?: boolean; type?: string };

type Runtime = {
  React: typeof import("react");
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: import("react").ComponentType<{
    config: unknown;
    defaultTheme?: string;
    children?: ReactNode;
  }>;
  createTamaguiConfig: (theme: unknown) => unknown;
  baseTheme: unknown;
  TextField: import("react").ComponentType<TextFieldProps>;
};

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const reactModule = await import("react");
    const React = reactModule;
    const { renderToString } = (await import("react-dom/server")) as {
      renderToString: Runtime["renderToString"];
    };
    const { TamaguiProvider }: Record<string, unknown> = await import("tamagui");
    const dist: Record<string, unknown> = await loadInternalDist();
    return {
      React,
      renderToString,
      TamaguiProvider: TamaguiProvider as Runtime["TamaguiProvider"],
      createTamaguiConfig: dist.createTamaguiConfig as Runtime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      TextField: dist.TextField as Runtime["TextField"],
    };
  })();
  return runtimePromise;
}
async function renderToHtml(element: ReactNode): Promise<string> {
  const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme } = await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  return renderToString(
    <TamaguiProvider config={config} defaultTheme="light">
      {element}
    </TamaguiProvider>,
  );
}
void test("SSR: a secure TextField renders type=password and no leaked RN prop (#262)", async () => {
  const { TextField } = await loadRuntime();
  const html = await renderToHtml(<TextField label="Password" secureTextEntry={true} />);
  assert.ok(html.includes('type="password"'), `expected type="password" in: ${html}`);
  assert.ok(!html.toLowerCase().includes("securetextentry"), "secureTextEntry must not leak to the DOM");
});
void test("SSR: a plain TextField does not render type=password (#262)", async () => {
  const { TextField } = await loadRuntime();
  const html = await renderToHtml(<TextField label="Email" />);
  assert.ok(!html.includes('type="password"'), `unexpected type="password" in: ${html}`);
  assert.ok(!html.toLowerCase().includes("securetextentry"), "secureTextEntry must not leak to the DOM");
});
void test("SSR: a caller-supplied type wins over the secure translation (#262)", async () => {
  const { TextField } = await loadRuntime();
  const html = await renderToHtml(<TextField label="Code" secureTextEntry={true} type="text" />);
  assert.ok(html.includes('type="text"'), `expected caller type="text" in: ${html}`);
  assert.ok(!html.includes('type="password"'), "caller type must win over the translation");
});
