/** Per-module tests split from StandalonePagesVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { sentinelVoice, renderWithVoice } from "../../../test/ssrRuntime.js";
import * as standalonePagesVoice from "../../../test/standalonePagesVoiceShared.js";

void test("AddRecipeMenuPage renders its title from the voice object", async () => {
  const { loadRuntime } = standalonePagesVoice;
  const { h, AddRecipeMenuPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "addRecipeMenuPage", { title: "SENT menu title" });
  const html = await renderWithVoice(h(AddRecipeMenuPage, { options: [] }), voice);
  assert.ok(html.includes("SENT menu title"), "the title renders from the voice object");
});
