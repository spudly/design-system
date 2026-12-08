/** Per-module tests split from RemainingViewsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { renderWithVoice } from "../../../test/ssrRuntime.js";
import * as remainingViewsVoice from "../../../test/remainingViewsVoiceShared.js";

void test("RecipeSharingView renders its defaults from the voice object", async () => {
  const { loadRuntime, noop } = remainingViewsVoice;
  const { h, RecipeSharingView, fixtureVoice } = await loadRuntime();
  const v = fixtureVoice.recipeSharingView;
  const base = {
    options: [{ value: "private", label: "Private" }],
    value: "private",
    onValueChange: noop,
    onSave: noop,
    consentChecked: false,
    onConsentCheckedChange: noop,
    consentDescription: "I agree to publish this recipe.",
    shareLinkUrl: "https://example.com/s/abc",
    onRotateShareLink: noop,
    onCopyShareLink: noop,
    permalinkUrl: "https://example.com/r/abc",
    onCopyPermalink: noop,
  };
  const html = await renderWithVoice(h(RecipeSharingView, base));
  for (const slot of [
    "title",
    "consentLabel",
    "saveLabel",
    "shareLinkLabel",
    "rotateShareLinkLabel",
    "copyShareLinkLabel",
    "permalinkLabel",
    "copyPermalinkLabel",
  ]) {
    assert.ok(html.includes(v[slot]), `slot ${slot} renders from the voice object`);
  }
  const pending = await renderWithVoice(h(RecipeSharingView, { ...base, pending: true }));
  assert.ok(pending.includes(v.savePendingLabel), "the save pending label renders");
});
