/** Per-module tests split from AccountViewsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { renderWithVoice } from "../../../test/ssrRuntime.js";
import * as accountViewsVoice from "../../../test/accountViewsVoiceShared.js";

void test("TransferRecipesView renders its defaults from the voice object", async () => {
  const { loadRuntime, noop } = accountViewsVoice;
  const { h, TransferRecipesView, fixtureVoice } = await loadRuntime();
  const v = fixtureVoice.transferRecipesView;
  const exportPicker = {
    search: "",
    onSearchChange: noop,
    items: [],
    selectedIds: [],
    onToggle: noop,
    onSelectAll: noop,
    onClearSelection: noop,
    onExport: noop,
    exportLabel: "Export selected",
  };
  const base = { exportPicker, onImportPress: noop };
  const html = await renderWithVoice(h(TransferRecipesView, base));
  for (const slot of ["title", "hint", "importLabel"]) {
    assert.ok(html.includes(v[slot]), `slot ${slot} renders from the voice object`);
  }
  const pending = await renderWithVoice(h(TransferRecipesView, { ...base, importPending: true }));
  assert.ok(pending.includes(v.importPendingLabel), "the import pending label renders");
});
