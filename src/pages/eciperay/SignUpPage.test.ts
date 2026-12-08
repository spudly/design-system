/** Per-module tests split from AuthPagesVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { sentinelVoice, renderWithVoice } from "../../../test/ssrRuntime.js";
import * as authPagesVoice from "../../../test/authPagesVoiceShared.js";

void test("SignUpPage renders its heading from the voice object", async () => {
  const { loadRuntime, noop } = authPagesVoice;
  const { h, SignUpPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "signUpPage", { heading: "SENT sign-up heading" });
  const html = await renderWithVoice(
    h(SignUpPage, {
      displayName: "",
      email: "",
      password: "",
      onDisplayNameChange: noop,
      onEmailChange: noop,
      onPasswordChange: noop,
      onSubmit: noop,
    }),
    voice,
  );
  assert.ok(html.includes("SENT sign-up heading"), "the heading renders from the voice object");
  assert.ok(!html.includes(fixtureVoice.signUpPage.heading), "no hard-coded heading renders");
});
