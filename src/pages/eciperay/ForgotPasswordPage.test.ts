/** Per-module tests split from AuthPagesVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { sentinelVoice, renderWithVoice } from "../../../test/ssrRuntime.js";
import * as authPagesVoice from "../../../test/authPagesVoiceShared.js";

void test("ForgotPasswordPage renders its heading and description from the voice object", async () => {
  const { loadRuntime, noop } = authPagesVoice;
  const { h, ForgotPasswordPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "forgotPasswordPage", {
    heading: "SENT forgot heading",
    description: "SENT forgot description",
  });
  const html = await renderWithVoice(
    h(ForgotPasswordPage, { email: "", onEmailChange: noop, onSubmit: noop }),
    voice,
  );
  assert.ok(html.includes("SENT forgot heading"), "the heading renders from the voice object");
  assert.ok(
    html.includes("SENT forgot description"),
    "the description renders from the voice object",
  );
});
