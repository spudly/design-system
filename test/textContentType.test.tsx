/**
 * Contract test for spudly/design-system#988: password managers on
 * Android would not autofill the Eciperay sign-in password field.
 * React Native's TextInput uses `textContentType` as the iOS autofill
 * identity and it complements `autoComplete` for Android Autofill
 * Framework classification, so the fields need both hints, paired
 * (username/email + password as a set).
 *
 * Converted in #981: the former source scans are DELETED. They
 * pinned the native half of the contract — `TextField`
 * destructuring `textContentType` out of its rest props and
 * forwarding the caller's value on native only, `PasswordField`'s
 * `"password"` default, and the auth forms' per-form values
 * (SignInForm `"username"`, SignUpForm `"emailAddress"`). None of
 * that is runtime-observable from this suite: the SSR runtime
 * below runs against the WEB build, where `textContentType` is
 * dropped by design, and no native renderer runs here — the
 * native forwarding is exercised by the on-device captures in
 * CI. What the web build CAN pin is pinned below:
 *
 * 1. On web, `textContentType` never reaches the rendered input —
 *    it is a native-only prop, and web keeps the `autoComplete`
 *    tokens (#321). This holds for a caller-supplied value on
 *    `TextField`, for `PasswordField`'s default, and for a
 *    caller-supplied value on `PasswordField` (which on native
 *    replaces the default).
 */
import "./registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReactNode } from "react";

import { loadInternalDist } from "./internalDist.js";

// Runtime imports are lazy (inside the SSR tests) so the tests
// still run and report when the build output is missing or
// broken, instead of the whole file failing at import time.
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

void test("SSR: a caller-supplied PasswordField textContentType does not reach the web input (#988)", async () => {
  const { PasswordField } = await loadRuntime();
  const html = await renderToHtml(
    <PasswordField
      label="Password"
      value="correct horse"
      onChangeText={() => null}
      showPasswordLabel="Show password"
      hidePasswordLabel="Hide password"
      autoComplete="password"
      textContentType="newPassword"
    />,
  );
  assert.ok(!/textContentType/i.test(html), `unexpected textContentType in: ${html}`);
  assert.ok(
    html.includes('autoComplete="current-password"'),
    `web keeps the translated autoComplete token in: ${html}`,
  );
});
