/**
 * Contract + behavior tests for RecipeExportPickerView's error
 * state (CodeRabbit finding on PR #452, verified against source):
 *
 * When the item query fails, the view renders the error Alert
 * INSTEAD of the CheckboxSelectList — the items are hidden — but
 * the BulkSelectToolbar above it used to keep Select all enabled
 * whenever the (cached) item list was non-empty, so a press would
 * select items the user cannot see. The contracts pinned here:
 * 1. In the error state the toolbar sees an empty visible set, so
 *    Select all disables (SSR-pinned below).
 * 2. An existing selection can still be cleared during the error
 *    state: the toolbar gates Clear selection on the selection
 *    itself, not on the visible count (SSR-pinned below).
 * 3. Outside the error state nothing changes: Select all enables
 *    with visible items, and the items render.
 *
 * Converted in #733 tranche 5: the two former source scans
 * (the view passing an empty visible count in the error state,
 * and the toolbar's disabled-prop wiring) were deleted —
 * both contracts are exactly what the SSR tests below pin at
 * runtime (Select all disabled / Clear selection enabled in
 * the error state; Select all enabled with visible items).
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";
import { buttonAttrs } from "../../../test/ssrRuntime.js";
import * as titledBannerViewsVoice from "../../../test/titledBannerViewsVoiceShared.js";

type CreateElementFn = (
  type: unknown,
  props: Record<string, unknown> | null,
  ...children: unknown[]
) => unknown;
type RenderToStringFn = (node: unknown) => string;
type CreateConfigFn = (theme: unknown) => Record<string, unknown>;
type ViewFn = (props: Record<string, unknown>) => unknown;

async function renderPicker(props: Record<string, unknown>): Promise<string> {
  const { createElement: h } = (await import("react")) as { createElement: CreateElementFn };
  const { renderToString } = (await import("react-dom/server")) as {
    renderToString: RenderToStringFn;
  };
  // eslint-disable-next-line design-system/no-page-styling -- test harness imports TamaguiProvider directly to render the view under test; tests ship no page code
  const { TamaguiProvider } = (await import("tamagui")) as Record<string, unknown>;
  const distRuntime = await loadInternalDist();
  const createTamaguiConfig = distRuntime.createTamaguiConfig as CreateConfigFn;
  const baseTheme = distRuntime.baseTheme;
  const RecipeExportPickerView = distRuntime.RecipeExportPickerView as ViewFn;
  const voiceModule = (await import("../../../dist/voice/index.js")) as Record<string, unknown>;
  const VoiceProvider = voiceModule.VoiceProvider;
  const voiceFixtures = (await import("../../../dist/voice/fixtures.js")) as Record<string, unknown>;
  const fixtureVoice = voiceFixtures.fixtureVoice;
  const config = createTamaguiConfig(baseTheme);
  return renderToString(
    h(
      TamaguiProvider,
      {
        config,
        defaultTheme: "light",
      },
      h(VoiceProvider, { voice: fixtureVoice }, h(RecipeExportPickerView, props)),
    ),
  );
}
const baseProps = {
  search: "",
  onSearchChange: () => { /* noop */ },
  items: [
    {
      id: "a",
      label: "Recipe A",
    },
    {
      id: "b",
      label: "Recipe B",
    },
  ],
  selectedIds: ["a"],
  onToggle: () => { /* noop */ },
  onSelectAll: () => { /* noop */ },
  onClearSelection: () => { /* noop */ },
  onExport: () => { /* noop */ },
  exportLabel: "Export selected (1)",
};
void test("error state: Select all is disabled, the selection can still be cleared, items stay hidden", async () => {
  const html = await renderPicker({
    ...baseProps,
    error: "Could not load recipes.",
  });
  assert.ok(html.includes("Could not load recipes."), "the error alert renders");
  assert.ok(!html.includes("Recipe A"), "the items are hidden behind the error");
  assert.match(buttonAttrs(html, "Select all"), /aria-disabled="true"/, "Select all is disabled");
  assert.match(
    buttonAttrs(html, "Clear selection"),
    /aria-disabled="false"/,
    "Clear selection stays enabled so the existing selection can be dropped",
  );
});
void test("no error: Select all is enabled and the items render", async () => {
  const html = await renderPicker({
    ...baseProps,
    error: null,
  });
  assert.ok(html.includes("Recipe A"), "the items render");
  assert.match(buttonAttrs(html, "Select all"), /aria-disabled="false"/, "Select all is enabled");
});

void test("RecipeExportPickerView renders its defaults from the voice object", async () => {
  const { loadRuntime, render, noop } = titledBannerViewsVoice;
  const { h, RecipeExportPickerView, fixtureVoice } = await loadRuntime();
  const v = fixtureVoice.recipeExportPickerView;
  const base = {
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
  const html = await render(h(RecipeExportPickerView, base));
  assert.ok(html.includes(v.searchPlaceholder), "the search placeholder renders");
  assert.ok(html.includes(v.emptyMessage), "the empty message renders");
  const exporting = await render(h(RecipeExportPickerView, { ...base, exporting: true }));
  assert.ok(exporting.includes(v.exportPendingLabel), "the export pending label renders");
});
