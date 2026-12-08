/** Per-module tests split from WidgetFallbacksVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { sentinelVoice, renderWithVoice } from "../../../test/ssrRuntime.js";
import * as widgetFallbacksVoice from "../../../test/widgetFallbacksVoiceShared.js";

void test("BulkSelectToolbar renders its search placeholder and selection count from the voice object", async () => {
  const { loadRuntime, noop } = widgetFallbacksVoice;
  const { h, BulkSelectToolbar, fixtureVoice } = await loadRuntime();
  const sentinels = {
    searchPlaceholder: "SENT toolbar search",
    selectedLabel: (count: number) => `SENT ${count} chosen`,
    selectAllLabel: "SENT select all",
    clearSelectionLabel: "SENT clear selection",
  };
  const voice = sentinelVoice(fixtureVoice, "bulkSelectToolbar", sentinels);
  const html = await renderWithVoice(
    h(BulkSelectToolbar, {
      search: "",
      onSearchChange: noop,
      selectedCount: 2,
      filteredCount: 3,
      onSelectAll: noop,
      onClearSelection: noop,
    }),
    voice,
  );
  assert.ok(
    html.includes(sentinels.searchPlaceholder),
    "the search placeholder renders from the voice object",
  );
  assert.ok(
    html.includes(sentinels.selectedLabel(2)),
    "the selection count renders through the voice formatter",
  );
  assert.ok(html.includes(sentinels.selectAllLabel), "the select-all label renders from the voice");
  assert.ok(
    html.includes(sentinels.clearSelectionLabel),
    "the clear-selection label renders from the voice object",
  );
});
