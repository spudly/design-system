/**
 * Contract test for spudly/design-system#988: password managers on
 * Android would not autofill the Eciperay sign-in password field.
 * React Native's TextInput uses `textContentType` as the iOS autofill
 * identity and it complements `autoComplete` for Android Autofill
 * Framework classification, so the fields need both hints, paired
 * (username/email + password as a set).
 *
 * The contract now:
 * 1. `TextField` destructures `textContentType` OUT of its rest props,
 *    so it cannot reach the Tamagui input unhandled.
 * 2. On native, the caller's value passes through unchanged. The
 *    native half is pinned by the source scan below; the SSR runtime
 *    tests run against the web build, like autoCompleteWeb.test.tsx.
 * 3. On web, `textContentType` is dropped entirely — it is a
 *    native-only prop, and web keeps the `autoComplete` tokens (#321).
 * 4. `PasswordField` defaults `textContentType` to `"password"` and
 *    forwards a caller-supplied value instead of the default.
 * 5. The auth forms set the email field's identity as appropriate:
 *    SignInForm uses `"username"` (the email is the credential
 *    username paired with the password) and SignUpForm uses
 *    `"emailAddress"` (a new account's email address).
 */
import "./registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
const textField = readCode("src/widgets/form/TextField.tsx");
const passwordField = readCode("src/widgets/form/PasswordField.tsx");

void test("TextField destructures textContentType out of rest (#988)", () => {
  assert.match(textField, /\n {2}textContentType,/);
  assert.match(textField, /from "tamagui"/);
  assert.match(textField, /isWeb/);
});

void test("TextField forwards textContentType on native only; web drops it (#988)", () => {
  assert.match(
    textField,
    /textContentType: isWeb \? undefined : textContentType/,
    "web must drop textContentType; native must forward the caller's value unchanged",
  );
  assert.match(
    textField,
    /\{\.\.\.textContentTypeProps\}/,
    "the per-platform props must reach the input",
  );
});

void test("PasswordField defaults textContentType to password and forwards it (#988)", () => {
  assert.match(passwordField, /textContentType = "password"/);
  assert.match(passwordField, /textContentType=\{textContentType\}/);
});

void test("auth forms set the email field textContentType as appropriate (#988)", () => {
  assert.match(readCode("src/views/eciperay/SignInForm.tsx"), /textContentType="username"/);
  assert.match(readCode("src/views/eciperay/SignUpForm.tsx"), /textContentType="emailAddress"/);
});

// Runtime imports are lazy (inside the SSR tests) so the source-scan
// tests above still run and report when the build output is missing
// or broken, instead of the whole file failing at import time.
type Runtime = {
  React: typeof import("react");
  renderToString: (element: ReactNode) => string;
  TamaguiProvider: import("react").ComponentType<{
    config?: unknown;
    defaultTheme?: string;
    children?: ReactNode;
  }>;
  createTamaguiConfig: (theme: unknown) => unknown;
  baseTheme: unknown;
  TextField: import("react").ComponentType<Record<string, unknown>>;
  PasswordField: import("react").ComponentType<Record<string, unknown>>;
};

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const reactModule = await import("react");
    const React = reactModule.default;
    const { renderToString } = (await import("react-dom/server")) as {
      renderToString: Runtime["renderToString"];
    };
    const tamaguiModule: Record<string, unknown> = await import("tamagui");
    const dist: Record<string, unknown> = await loadInternalDist();
    return {
      React,
      renderToString,
      TamaguiProvider: tamaguiModule.TamaguiProvider as Runtime["TamaguiProvider"],
      createTamaguiConfig: dist.createTamaguiConfig as Runtime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      TextField: dist.TextField as Runtime["TextField"],
      PasswordField: dist.PasswordField as Runtime["PasswordField"],
    };
  })();
  return runtimePromise;
}
async function renderToHtml(element: ReactNode) {
  const { renderToString, TamaguiProvider, createTamaguiConfig, baseTheme } = await loadRuntime();
  const config = createTamaguiConfig(baseTheme);
  return renderToString(
    <TamaguiProvider config={config} defaultTheme="light">
      {element}
    </TamaguiProvider>,
  );
}

void test("SSR: textContentType does not reach the web input (#988)", async () => {
  const { TextField } = await loadRuntime();
  const html = await renderToHtml(
    <TextField label="Email" autoComplete="email" textContentType="username" />,
  );
  assert.ok(!/textContentType/i.test(html), `unexpected textContentType in: ${html}`);
  assert.ok(html.includes('autoComplete="email"'), `web keeps the autoComplete token in: ${html}`);
});

void test("SSR: PasswordField's default textContentType does not reach the web input (#988)", async () => {
  const { PasswordField } = await loadRuntime();
  const html = await renderToHtml(
    <PasswordField
      label="Password"
      value="correct horse"
      onChangeText={() => null}
      showPasswordLabel="Show password"
      hidePasswordLabel="Hide password"
      autoComplete="password"
    />,
  );
  assert.ok(!/textContentType/i.test(html), `unexpected textContentType in: ${html}`);
  assert.ok(
    html.includes('autoComplete="current-password"'),
    `web keeps the translated autoComplete token in: ${html}`,
  );
});
