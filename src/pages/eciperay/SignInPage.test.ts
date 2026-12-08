/** Per-module tests split from AuthPagesVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { sentinelVoice, renderWithVoice } from "../../../test/ssrRuntime.js";
import * as authPagesVoice from "../../../test/authPagesVoiceShared.js";

void test("SignInPage renders its heading from the voice object", async () => {
  const { loadRuntime, noop } = authPagesVoice;
  const { h, SignInPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "signInPage", { heading: "SENT sign-in heading" });
  const html = await renderWithVoice(
    h(SignInPage, {
      email: "",
      password: "",
      onEmailChange: noop,
      onPasswordChange: noop,
      onSubmit: noop,
    }),
    voice,
  );
  assert.ok(html.includes("SENT sign-in heading"), "the heading renders from the voice object");
  assert.ok(!html.includes(fixtureVoice.signInPage.heading), "no hard-coded heading renders");
});
