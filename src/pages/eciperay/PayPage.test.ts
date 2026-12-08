/** Per-module tests split from StandalonePagesVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { sentinelVoice, renderWithVoice } from "../../../test/ssrRuntime.js";
import * as standalonePagesVoice from "../../../test/standalonePagesVoiceShared.js";

void test("PayPage renders its unconfigured copy from the voice object", async () => {
  const { loadRuntime, paySentinels } = standalonePagesVoice;
  const { h, PayPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "payPage", paySentinels);
  const html = await renderWithVoice(h(PayPage, { status: "unconfigured" }), voice);
  assert.ok(html.includes(paySentinels.title), "the title renders from the voice object");
  assert.ok(
    html.includes(paySentinels.unconfiguredBody),
    "the unconfigured body renders from the voice object",
  );
});

void test("PayPage renders its needs-transaction copy and home default from the voice object", async () => {
  const { loadRuntime, paySentinels } = standalonePagesVoice;
  const { h, PayPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "payPage", paySentinels);
  const html = await renderWithVoice(
    h(PayPage, { status: "needs-transaction", homeHref: "/home" }),
    voice,
  );
  assert.ok(
    html.includes(paySentinels.needsTransactionTitle),
    "the needs-transaction title renders from the voice object",
  );
  assert.ok(
    html.includes(paySentinels.needsTransactionBody),
    "the needs-transaction body renders from the voice object",
  );
  assert.ok(
    html.includes(paySentinels.homeLabel),
    "the home-button default renders from the voice object",
  );
  const caller = await renderWithVoice(
    h(PayPage, { status: "needs-transaction", homeHref: "/home", homeLabel: "Caller home" }),
    voice,
  );
  assert.ok(caller.includes("Caller home"), "a caller-passed home label wins over the voice");
  assert.ok(!caller.includes(paySentinels.homeLabel), "the voice home default is not used");
});

void test("PayPage renders its opening label and message from the voice object", async () => {
  const { loadRuntime, paySentinels } = standalonePagesVoice;
  const { h, PayPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "payPage", paySentinels);
  const html = await renderWithVoice(h(PayPage, { status: "opening" }), voice);
  assert.ok(
    html.includes(paySentinels.openingLabel),
    "the opening spinner label renders from the voice object",
  );
  assert.ok(
    html.includes(paySentinels.openingMessage),
    "the opening message renders from the voice object",
  );
});

void test("PayPage renders its closed and error copy and retry actions from the voice object", async () => {
  const { loadRuntime, noop, paySentinels } = standalonePagesVoice;
  const { h, PayPage, fixtureVoice } = await loadRuntime();
  const voice = sentinelVoice(fixtureVoice, "payPage", paySentinels);
  const closed = await renderWithVoice(h(PayPage, { status: "closed", onRetryPress: noop }), voice);
  assert.ok(closed.includes(paySentinels.closedBody), "the closed body renders from the voice");
  assert.ok(
    closed.includes(paySentinels.reopenLabel),
    "the reopen action renders from the voice object",
  );
  const error = await renderWithVoice(h(PayPage, { status: "error", onRetryPress: noop }), voice);
  assert.ok(error.includes(paySentinels.errorBody), "the error body renders from the voice");
  assert.ok(error.includes(paySentinels.retryLabel), "the retry action renders from the voice");
});
