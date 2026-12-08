/** Per-module tests split from AuthFormsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { renderWithVoice } from "../../../test/ssrRuntime.js";
import * as authFormsVoice from "../../../test/authFormsVoiceShared.js";

void test("SignUpForm renders its copy from the voice object", async () => {
  const { loadRuntime, noop } = authFormsVoice;
  const { h, SignUpForm, fixtureVoice } = await loadRuntime();
  const props = {
    displayName: "",
    email: "",
    password: "",
    onDisplayNameChange: noop,
    onEmailChange: noop,
    onPasswordChange: noop,
    onSubmit: noop,
    signInHref: "/sign-in",
  };
  const html = await renderWithVoice(h(SignUpForm, props));
  for (const slot of [
    "nameLabel",
    "emailLabel",
    "passwordLabel",
    "showPasswordLabel",
    "submitLabel",
    "signInLabel",
  ]) {
    assert.ok(
      html.includes(fixtureVoice.signUpForm[slot]),
      `slot ${slot} renders from the voice object`,
    );
  }
  const pending = await renderWithVoice(h(SignUpForm, { ...props, loading: true }));
  assert.ok(
    pending.includes(fixtureVoice.signUpForm.submitPendingLabel),
    "the pending submit label renders",
  );
});
