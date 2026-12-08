/** Per-module tests split from UtilityPagesVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { sentinelVoice, renderWithVoice } from "../../../test/ssrRuntime.js";
import * as utilityPagesVoice from "../../../test/utilityPagesVoiceShared.js";

void test("FeedbackPage renders its copy from the voice object", async () => {
  const { loadRuntime, feedbackSentinels, feedbackBase } = utilityPagesVoice;
  const { h, FeedbackPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "feedbackPage", feedbackSentinels);
  const html = await renderWithVoice(h(FeedbackPage, feedbackBase), voice);
  for (const slot of [
    "title",
    "description",
    "messageLabel",
    "messagePlaceholder",
    "replyEmailLabel",
    "replyEmailPlaceholder",
    "bugLabel",
    "submitLabel",
  ] as const) {
    assert.ok(html.includes(feedbackSentinels[slot]), `slot ${slot} renders from the voice object`);
  }
});

void test("FeedbackPage renders its submitted thanks and pending submit label from the voice object", async () => {
  const { loadRuntime, feedbackSentinels, feedbackBase } = utilityPagesVoice;
  const { h, FeedbackPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "feedbackPage", feedbackSentinels);
  const submitted = await renderWithVoice(
    h(FeedbackPage, { ...feedbackBase, submitted: true }),
    voice,
  );
  assert.ok(
    submitted.includes(feedbackSentinels.submittedMessage),
    "the submitted thanks renders from the voice object",
  );
  const pending = await renderWithVoice(
    h(FeedbackPage, { ...feedbackBase, submitting: true }),
    voice,
  );
  assert.ok(
    pending.includes(feedbackSentinels.submitPendingLabel),
    "the pending submit label renders from the voice object",
  );
});

void test("FeedbackPage renders its cancel label from the shared voice slot, with the prop winning", async () => {
  const { loadRuntime, noop, feedbackBase } = utilityPagesVoice;
  const { h, FeedbackPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "common", { cancelLabel: "SENT cancel label" });
  const withCancel = await renderWithVoice(
    h(FeedbackPage, { ...feedbackBase, onCancel: noop }),
    voice,
  );
  assert.ok(
    withCancel.includes("SENT cancel label"),
    "the cancel label renders from voice.common.cancelLabel when onCancel is supplied",
  );
  const caller = await renderWithVoice(
    h(FeedbackPage, { ...feedbackBase, onCancel: noop, cancelLabel: "Caller cancel" }),
    voice,
  );
  assert.ok(caller.includes("Caller cancel"), "a caller cancelLabel wins over the voice default");
  assert.ok(!caller.includes("SENT cancel label"), "the voice cancel label is not used");
  const withoutCancel = await renderWithVoice(h(FeedbackPage, feedbackBase), voice);
  assert.ok(
    !withoutCancel.includes("SENT cancel label"),
    "no cancel control renders when no onCancel handler is supplied",
  );
});
