/** Per-module test for exportPickerFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Picker = {
  search: string;
  items: { id: string; label: string }[];
  selectedIds: string[];
  exportLabel: string;
  onSearchChange: () => void;
  onToggle: () => void;
  onSelectAll: () => void;
  onClearSelection: () => void;
  onExport: () => void;
};
const { exportPickerFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/exportPickerFixture.js"
)) as { exportPickerFixture: Picker };

void test("exportPickerFixture starts with an empty search and two recipes", () => {
  assert.equal(exportPickerFixture.search, "");
  assert.deepEqual(exportPickerFixture.items, [
    { id: "r1", label: "Skillet Chicken" },
    { id: "r2", label: "First Soup" },
  ]);
});

void test("exportPickerFixture selection and export label agree, and handlers are noops", () => {
  assert.deepEqual(exportPickerFixture.selectedIds, ["r1"]);
  assert.equal(exportPickerFixture.exportLabel, "Export selected (1)");
  for (const handler of [
    exportPickerFixture.onSearchChange,
    exportPickerFixture.onToggle,
    exportPickerFixture.onSelectAll,
    exportPickerFixture.onClearSelection,
    exportPickerFixture.onExport,
  ]) {
    assert.doesNotThrow(() => {
      handler();
    });
  }
});
