/** Per-module tests split from AuthFormsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { renderWithVoice } from "../../../test/ssrRuntime.js";
import * as authFormsVoice from "../../../test/authFormsVoiceShared.js";

void test("SignInForm renders its copy from the voice object", async () => {
  const { loadRuntime, renderWithoutVoice, noop } = authFormsVoice;
  const { h, SignInForm, fixtureVoice } = await loadRuntime();
  const props = {
    email: "",
    password: "",
    onEmailChange: noop,
    onPasswordChange: noop,
    onSubmit: noop,
    signUpHref: "/sign-up",
    forgotPasswordHref: "/forgot-password",
  };
  const html = await renderWithVoice(h(SignInForm, props));
  for (const slot of [
    "emailLabel",
    "passwordLabel",
    "showPasswordLabel",
    "submitLabel",
    "createAccountLabel",
    "forgotPasswordLabel",
  ]) {
    assert.ok(
      html.includes(fixtureVoice.signInForm[slot]),
      `slot ${slot} renders from the voice object`,
    );
  }
  const pending = await renderWithVoice(h(SignInForm, { ...props, loading: true }));
  assert.ok(
    pending.includes(fixtureVoice.signInForm.submitPendingLabel),
    "the pending submit label renders",
  );
  await assert.rejects(() => renderWithoutVoice(h(SignInForm, props)), /no VoiceProvider found/);
});
