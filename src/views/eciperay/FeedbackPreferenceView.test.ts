/** Per-module tests split from AccountViewsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { renderWithVoice } from "../../../test/ssrRuntime.js";
import * as accountViewsVoice from "../../../test/accountViewsVoiceShared.js";

void test("FeedbackPreferenceView renders its defaults from the voice object", async () => {
  const { loadRuntime, noop } = accountViewsVoice;
  const { h, FeedbackPreferenceView, fixtureVoice } = await loadRuntime();
  const v = fixtureVoice.feedbackPreferenceView;
  const base = {
    shortcutEnabled: false,
    onShortcutEnabledChange: noop,
    consent: null,
    onAcceptConsent: noop,
    onDeclineConsent: noop,
  };
  const html = await renderWithVoice(h(FeedbackPreferenceView, base));
  for (const slot of ["title", "shortcutLabel", "shortcutDescription"]) {
    assert.ok(html.includes(v[slot]), `slot ${slot} renders from the voice object`);
  }
  const prompt = await renderWithVoice(
    h(FeedbackPreferenceView, { ...base, consentPromptOpen: true }),
  );
  for (const slot of ["consentPromptText", "acceptLabel", "declineLabel"]) {
    assert.ok(prompt.includes(v[slot]), `slot ${slot} renders from the voice object`);
  }
  const settled = await renderWithVoice(
    h(FeedbackPreferenceView, {
      ...base,
      consent: true,
      onWithdrawConsent: noop,
      choicesHref: "/privacy-choices",
    }),
  );
  for (const slot of ["withdrawLabel", "choicesHintBefore", "choicesLinkLabel"]) {
    assert.ok(settled.includes(v[slot]), `slot ${slot} renders from the voice object`);
  }
});
