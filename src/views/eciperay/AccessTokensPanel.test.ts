/** Per-module tests split from AccountViewsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { renderWithVoice } from "../../../test/ssrRuntime.js";
import * as accountViewsVoice from "../../../test/accountViewsVoiceShared.js";

void test("AccessTokensPanel renders its chrome from the voice object", async () => {
  const { loadRuntime, noop } = accountViewsVoice;
  const { h, AccessTokensPanel, fixtureVoice } = await loadRuntime();
  const v = fixtureVoice.accessTokensPanel;
  const base = {
    tokens: [],
    tokenName: "",
    onTokenNameChange: noop,
    onCreate: noop,
    createdSecret: null,
    onDismissSecret: noop,
    onRevoke: noop,
  };
  const html = await renderWithVoice(h(AccessTokensPanel, base));
  for (const slot of [
    "title",
    "infoText",
    "tokenNameLabel",
    "tokenNamePlaceholder",
    "createLabel",
    "emptyMessage",
  ]) {
    assert.ok(html.includes(v[slot]), `slot ${slot} renders from the voice object`);
  }
  const created = await renderWithVoice(
    h(AccessTokensPanel, { ...base, createdSecret: "secret-value" }),
  );
  for (const slot of ["createdSecretTitle", "createdSecretHint", "doneLabel"]) {
    assert.ok(created.includes(v[slot]), `slot ${slot} renders from the voice object`);
  }
});
