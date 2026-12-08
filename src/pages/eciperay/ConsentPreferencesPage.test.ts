/** Per-module tests split from UtilityPagesVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { sentinelVoice, renderWithVoice } from "../../../test/ssrRuntime.js";
import * as utilityPagesVoice from "../../../test/utilityPagesVoiceShared.js";

void test("ConsentPreferencesPage renders its copy and defaults from the voice object", async () => {
  const { loadRuntime, consentSentinels, consentBase } = utilityPagesVoice;
  const { h, ConsentPreferencesPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "consentPreferencesPage", consentSentinels);
  const notSet = await renderWithVoice(
    h(ConsentPreferencesPage, { ...consentBase, currentChoice: null }),
    voice,
  );
  for (const slot of [
    "title",
    "description",
    "hint",
    "currentChoiceLabel",
    "notSetLabel",
    "acceptLabel",
    "declineLabel",
    "withdrawLabel",
  ] as const) {
    assert.ok(
      notSet.includes(consentSentinels[slot]),
      `slot ${slot} renders from the voice object`,
    );
  }
  const accepted = await renderWithVoice(
    h(ConsentPreferencesPage, { ...consentBase, currentChoice: "accepted" }),
    voice,
  );
  assert.ok(
    accepted.includes(consentSentinels.acceptedLabel),
    "the accepted choice label renders from the voice object",
  );
  const declined = await renderWithVoice(
    h(ConsentPreferencesPage, { ...consentBase, currentChoice: "declined" }),
    voice,
  );
  assert.ok(
    declined.includes(consentSentinels.declinedLabel),
    "the declined choice label renders from the voice object",
  );
  const caller = await renderWithVoice(
    h(ConsentPreferencesPage, {
      ...consentBase,
      currentChoice: null,
      description: "Caller description",
      hint: "Caller hint",
    }),
    voice,
  );
  assert.ok(caller.includes("Caller description"), "a caller description wins over the voice");
  assert.ok(caller.includes("Caller hint"), "a caller hint wins over the voice");
  assert.ok(!caller.includes(consentSentinels.description), "the voice description is not used");
});
