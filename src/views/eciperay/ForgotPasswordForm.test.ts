/** Per-module tests split from AuthFormsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { renderWithVoice } from "../../../test/ssrRuntime.js";
import * as authFormsVoice from "../../../test/authFormsVoiceShared.js";

void test("ForgotPasswordForm renders its copy from the voice object", async () => {
  const { loadRuntime, noop } = authFormsVoice;
  const { h, ForgotPasswordForm, fixtureVoice } = await loadRuntime();
  const props = { email: "", onEmailChange: noop, onSubmit: noop, signInHref: "/sign-in" };
  const html = await renderWithVoice(h(ForgotPasswordForm, props));
  for (const slot of ["emailLabel", "submitLabel", "backToSignInLabel"]) {
    assert.ok(
      html.includes(fixtureVoice.forgotPasswordForm[slot]),
      `slot ${slot} renders from the voice object`,
    );
  }
  const pending = await renderWithVoice(h(ForgotPasswordForm, { ...props, loading: true }));
  assert.ok(
    pending.includes(fixtureVoice.forgotPasswordForm.submitPendingLabel),
    "the pending submit label renders",
  );
});
