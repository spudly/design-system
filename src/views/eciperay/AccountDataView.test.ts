/** Per-module tests split from AccountViewsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { renderWithVoice } from "../../../test/ssrRuntime.js";
import * as accountViewsVoice from "../../../test/accountViewsVoiceShared.js";

void test("AccountDataView renders its defaults from the voice object, and caller props win", async () => {
  const { loadRuntime, noop } = accountViewsVoice;
  const { h, AccountDataView, fixtureVoice } = await loadRuntime();
  const v = fixtureVoice.accountDataView;
  const base = { onExportData: noop, onDeleteAccount: noop };
  const html = await renderWithVoice(h(AccountDataView, base));
  for (const slot of ["title", "description", "exportLabel", "deleteLabel"]) {
    assert.ok(html.includes(v[slot]), `slot ${slot} renders from the voice object`);
  }
  const pending = await renderWithVoice(
    h(AccountDataView, { ...base, exportPending: true, deletePending: true }),
  );
  assert.ok(pending.includes(v.exportPendingLabel), "the export pending label renders");
  assert.ok(pending.includes(v.deletePendingLabel), "the delete pending label renders");
  const caller = await renderWithVoice(h(AccountDataView, { ...base, title: "Caller title" }));
  assert.ok(caller.includes("Caller title"), "a caller-passed title wins over the voice default");
  assert.ok(!caller.includes(v.title), "the voice default is displaced by the caller prop");
});
