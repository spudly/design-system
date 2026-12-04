/**
 * Contract tests for #255: the DS auth screens submit on
 * Enter/return. The retired web views were native forms, so
 * Enter submitted; the DS screens render TextFields whose
 * fields are internal to each screen's form unit (the
 * SignInForm/SignUpForm/ForgotPasswordForm/ResetPasswordForm
 * components the auth pages compose since #119), so the
 * submit-on-enter wiring lives in the form unit.
 *
 * Converted from source scans to runtime checks in #981:
 * each form is SSR-rendered against the built output under
 * the fixture voice, and the rendered output pins the
 * observable half of the contract — every form renders
 * exactly its field count as real inputs, and its submit
 * button is named for the label it renders in both states
 * (idle label, enabled; pending label, disabled while
 * loading — the state the field submission is held in).
 *
 * Deleted in the conversion (not runtime-observable):
 * - The per-field `onSubmitEditing={submitFromField}` wiring
 *   pins and the handler's loading guard: submit-editing is
 *   an event the SSR renderer never fires, and no JS
 *   renderer in this repo dispatches it — the wiring is
 *   exercised on device and in Storybook, not here.
 * - The IME composition guard pins (TextField /
 *   useImeCompositionGuard internals): composition events
 *   are likewise never dispatched by the SSR renderer; the
 *   guard's behavior is a web event-timing property, not a
 *   rendered-output property.
 * - The final field's `returnKeyType="go"` pin: Tamagui's
 *   web Input destructures returnKeyType without emitting
 *   it to the DOM, so it has no rendered-output equivalent.
 *
 * Runtime assertions run against the built output: `npm run
 * build` first (the `test` script does both).
 */
import "./registerSvgStub.js";
import assert from "node:assert/strict";
import test from "node:test";

import type { ReactNode } from "react";

import { loadInternalDist } from "./internalDist.js";
import { renderSsr } from "./ssrRuntime.js";

type TestComponent = import("react").ComponentType<Record<string, unknown>>;

type FixtureVoice = Record<string, Record<string, string>>;

type Runtime = {
  h: typeof import("react").createElement;
  fixtureVoice: FixtureVoice;
  SignInForm: TestComponent;
  SignUpForm: TestComponent;
  ForgotPasswordForm: TestComponent;
  ResetPasswordForm: TestComponent;
};

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const reactModule = await import("react");
    const dist: Record<string, unknown> = await loadInternalDist();
    const voiceFixtures = (await import("../dist/voice/fixtures.js")) as Record<string, unknown>;
    return {
      h: reactModule.createElement,
      fixtureVoice: voiceFixtures.fixtureVoice as FixtureVoice,
      SignInForm: dist.SignInForm as TestComponent,
      SignUpForm: dist.SignUpForm as TestComponent,
      ForgotPasswordForm: dist.ForgotPasswordForm as TestComponent,
      ResetPasswordForm: dist.ResetPasswordForm as TestComponent,
    };
  })();
  return runtimePromise;
}

async function renderForm(element: ReactNode): Promise<string> {
  return renderSsr(element, { voice: true, stripStyle: true });
}

const noop = () => {
  /* noop */
};

const AUTH_FORMS = [
  {
    name: "SignInForm",
    voiceKey: "signInForm",
    fields: 2,
    props: {
      email: "",
      password: "",
      onEmailChange: noop,
      onPasswordChange: noop,
      onSubmit: noop,
    },
  },
  {
    name: "SignUpForm",
    voiceKey: "signUpForm",
    fields: 3,
    props: {
      displayName: "",
      email: "",
      password: "",
      onDisplayNameChange: noop,
      onEmailChange: noop,
      onPasswordChange: noop,
      onSubmit: noop,
    },
  },
  {
    name: "ForgotPasswordForm",
    voiceKey: "forgotPasswordForm",
    fields: 1,
    props: { email: "", onEmailChange: noop, onSubmit: noop },
  },
  {
    name: "ResetPasswordForm",
    voiceKey: "resetPasswordForm",
    fields: 1,
    props: { password: "", onPasswordChange: noop, onSubmit: noop },
  },
] as const;

for (const { name, voiceKey, fields, props } of AUTH_FORMS) {
  void test(`${name}: renders its fields and an enabled submit named for its idle label`, async () => {
    const runtime = await loadRuntime();
    const Form = runtime[name];
    const voice = runtime.fixtureVoice[voiceKey];
    const html = await renderForm(runtime.h(Form, { ...props }));
    assert.equal(
      (html.match(/<input[\s>]/g) ?? []).length,
      fields,
      `${name} renders exactly its ${fields} field(s) as inputs`,
    );
    assert.ok(
      html.includes(`aria-label="${voice.submitLabel}"`),
      `${name} submit button is named for the label it renders`,
    );
    assert.ok(html.includes(voice.submitLabel), `${name} renders its idle submit label`);
    assert.ok(
      !html.includes('aria-disabled="true"'),
      `${name} submit is not disabled while idle (field submission is live)`,
    );
  });

  void test(`${name}: while loading the submit is disabled under its pending label`, async () => {
    const runtime = await loadRuntime();
    const Form = runtime[name];
    const voice = runtime.fixtureVoice[voiceKey];
    const html = await renderForm(runtime.h(Form, { ...props, loading: true }));
    assert.ok(
      html.includes(`aria-label="${voice.submitPendingLabel}"`),
      `${name} submit button is named for the pending label it renders`,
    );
    assert.ok(html.includes(voice.submitPendingLabel), `${name} renders its pending label`);
    assert.ok(
      html.includes('aria-disabled="true"'),
      `${name} submit is disabled while loading — the state field submission is held in`,
    );
  });
}
