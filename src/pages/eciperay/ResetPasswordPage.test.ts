/** Per-module tests split from AuthPagesVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { sentinelVoice, renderWithVoice } from "../../../test/ssrRuntime.js";
import * as authPagesVoice from "../../../test/authPagesVoiceShared.js";

void test("ResetPasswordPage renders its heading and description from the voice object", async () => {
  const { loadRuntime, noop } = authPagesVoice;
  const { h, ResetPasswordPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "resetPasswordPage", {
    heading: "SENT reset heading",
    description: "SENT reset description",
  });
  const html = await renderWithVoice(
    h(ResetPasswordPage, { password: "", onPasswordChange: noop, onSubmit: noop }),
    voice,
  );
  assert.ok(html.includes("SENT reset heading"), "the heading renders from the voice object");
  assert.ok(
    html.includes("SENT reset description"),
    "the description renders from the voice object",
  );
});
