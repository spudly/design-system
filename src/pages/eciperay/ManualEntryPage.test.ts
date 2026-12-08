/** Per-module tests split from StandalonePagesVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { sentinelVoice, renderWithVoice } from "../../../test/ssrRuntime.js";
import * as standalonePagesVoice from "../../../test/standalonePagesVoiceShared.js";

void test("ManualEntryPage renders its heading from the voice object", async () => {
  const { loadRuntime } = standalonePagesVoice;
  const { h, ManualEntryPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "manualEntryPage", { heading: "SENT manual heading" });
  const html = await renderWithVoice(h(ManualEntryPage, null, "Caller child content"), voice);
  assert.ok(html.includes("SENT manual heading"), "the heading renders from the voice object");
  assert.ok(html.includes("Caller child content"), "the caller-supplied children still render");
});
