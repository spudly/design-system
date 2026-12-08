/** Per-module tests split from AuthFormsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { renderWithVoice } from "../../../test/ssrRuntime.js";
import * as authFormsVoice from "../../../test/authFormsVoiceShared.js";

void test("ResetPasswordForm renders its copy from the voice object", async () => {
  const { loadRuntime, noop } = authFormsVoice;
  const { h, ResetPasswordForm, fixtureVoice } = await loadRuntime();
  const props = { password: "", onPasswordChange: noop, onSubmit: noop };
  const html = await renderWithVoice(h(ResetPasswordForm, props));
  for (const slot of ["passwordLabel", "showPasswordLabel", "submitLabel"]) {
    assert.ok(
      html.includes(fixtureVoice.resetPasswordForm[slot]),
      `slot ${slot} renders from the voice object`,
    );
  }
  const pending = await renderWithVoice(h(ResetPasswordForm, { ...props, loading: true }));
  assert.ok(
    pending.includes(fixtureVoice.resetPasswordForm.submitPendingLabel),
    "the pending submit label renders",
  );
});
