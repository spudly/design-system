/** Per-module tests split from AccountViewsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { renderWithVoice } from "../../../test/ssrRuntime.js";
import * as accountViewsVoice from "../../../test/accountViewsVoiceShared.js";

void test("SubscriptionView renders its defaults from the voice object", async () => {
  const { loadRuntime, noop } = accountViewsVoice;
  const { h, SubscriptionView, fixtureVoice } = await loadRuntime();
  const v = fixtureVoice.subscriptionView;
  const base = { onManage: noop, onRefresh: noop, portalUrl: "https://example.com/portal" };
  const html = await renderWithVoice(h(SubscriptionView, base));
  for (const slot of ["title", "manageLabel", "refreshLabel", "portalLabel"]) {
    assert.ok(html.includes(v[slot]), `slot ${slot} renders from the voice object`);
  }
  const pending = await renderWithVoice(
    h(SubscriptionView, { ...base, managePending: true, refreshPending: true }),
  );
  assert.ok(pending.includes(v.managePendingLabel), "the manage pending label renders");
  assert.ok(pending.includes(v.refreshPendingLabel), "the refresh pending label renders");
});
