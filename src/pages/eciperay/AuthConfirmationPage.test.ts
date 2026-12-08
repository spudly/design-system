/** Per-module tests split from UtilityPagesVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { renderWithVoice } from "../../../test/ssrRuntime.js";
import * as utilityPagesVoice from "../../../test/utilityPagesVoiceShared.js";

void test("AuthConfirmationPage renders only caller-supplied copy — no voice slots", async () => {
  const { loadRuntime } = utilityPagesVoice;
  const { h, AuthConfirmationPage, fixtureVoice } = await loadRuntime();
  const html = await renderWithVoice(
    h(AuthConfirmationPage, {
      title: "Caller confirmation title",
      body: "Caller confirmation body",
      backLabel: "Caller back label",
      backHref: "/back",
    }),
    fixtureVoice,
  );
  assert.ok(html.includes("Caller confirmation title"), "the caller title renders");
  assert.ok(html.includes("Caller confirmation body"), "the caller body renders");
  assert.ok(html.includes("Caller back label"), "the caller back label renders");
});
