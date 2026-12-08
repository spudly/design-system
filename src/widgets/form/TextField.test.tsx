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
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReactNode } from "react";

import { readCode } from "../../../test/sourceRead.js";
import { loadDistSsrRuntime, renderSsr, type TypedSsrRuntime } from "../../../test/ssrRuntime.js";
import * as formControlsError from "../../../test/formControlsErrorShared.js";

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

type Runtime = TypedSsrRuntime<{
  TextField: import("react").ComponentType<TextFieldProps>;
}>;

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= loadDistSsrRuntime((dist) => ({
    TextField: dist.TextField as Runtime["TextField"],
  }));
  return runtimePromise;
}
async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element);
}
void test("SSR: a secure TextField renders type=password and no leaked RN prop (#262)", async () => {
  const { TextField } = await loadRuntime();
  const html = await renderToHtml(<TextField label="Password" secureTextEntry={true} />);
  assert.ok(html.includes('type="password"'), `expected type="password" in: ${html}`);
  assert.ok(
    !html.toLowerCase().includes("securetextentry"),
    "secureTextEntry must not leak to the DOM",
  );
});
void test("SSR: a plain TextField does not render type=password (#262)", async () => {
  const { TextField } = await loadRuntime();
  const html = await renderToHtml(<TextField label="Email" />);
  assert.ok(!html.includes('type="password"'), `unexpected type="password" in: ${html}`);
  assert.ok(
    !html.toLowerCase().includes("securetextentry"),
    "secureTextEntry must not leak to the DOM",
  );
});
void test("SSR: a caller-supplied type wins over the secure translation (#262)", async () => {
  const { TextField } = await loadRuntime();
  const html = await renderToHtml(<TextField label="Code" secureTextEntry={true} type="text" />);
  assert.ok(html.includes('type="text"'), `expected caller type="text" in: ${html}`);
  assert.ok(!html.includes('type="password"'), "caller type must win over the translation");
});

void test("SSR: TextField renders its error through an Alert wired by describedby (#804)", async () => {
  const { loadRuntime, renderToHtml, assertAlertError } = formControlsError;
  const { TextField } = await loadRuntime();
  const html = await renderToHtml(
    <TextField
      id="name"
      label="Name"
      value=""
      onChangeText={() => null}
      error="Name is required."
    />,
  );
  assertAlertError(html, "Name is required.", "TextField");
  assert.ok(html.includes('aria-invalid="true"'), "TextField: the input reports the error state");
  assert.ok(
    html.includes('aria-describedby="name-error"'),
    "TextField: the input describes itself by the error id",
  );
  assert.ok(html.includes('id="name-error"'), "TextField: the Alert carries the error id");
});

void test("SSR: no error UI renders when error is unset (#804)", async () => {
  const { loadRuntime, renderToHtml } = formControlsError;
  const { SearchField, Switch } = await loadRuntime();
  const html = await renderToHtml(
    <>
      <SearchField label="Search" value="" onChangeText={() => null} />
      <Switch label="Notify me" checked={false} onCheckedChange={() => null} />
    </>,
  );
  assert.ok(!html.includes('role="alert"'), "no Alert renders without an error");
  assert.ok(!html.includes("aria-invalid"), "no invalid state is reported without an error");
});
