/**
 * Tests for VersionToolbar (#1032 tranche 8): the
 * story-shared version-picker toolbar — an info Badge
 * reading "Evolving" beside the Version SelectField preset
 * to v3 (Active) with v2 and v1 behind it, its change
 * handler a deliberate no-op (the stories own no version
 * state). Story tooling, loaded directly from dist.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";
import {
  createDistModuleLoader,
  renderToHtmlWithVoice,
  type WidgetComponent,
} from "../../../test/contentFormWidgetsSsr.js";

const code = readCode("src/widgets/actions/versionToolbar.tsx");

const loadToolbar = createDistModuleLoader<{ VersionToolbar: WidgetComponent }>(
  "widgets/actions/versionToolbar",
  (mod) => ({ VersionToolbar: mod.VersionToolbar as WidgetComponent }),
);

void test("VersionToolbar ships in its built internal module", async () => {
  const { VersionToolbar } = await loadToolbar();
  assert.equal(typeof VersionToolbar, "function");
});

void test("the toolbar composes the badge and the preset version select (source)", () => {
  assert.match(code, /<Badge tone="info">Evolving<\/Badge>/, "the status badge reads Evolving at info tone");
  assert.match(code, /<SelectField\s+label="Version"\s+value="v3"/, "the select is preset to the active v3");
  assert.match(code, /\{ value: "v3", label: "v3 — Active" \}/, "v3 is labelled active");
  assert.match(code, /\{ value: "v2", label: "v2" \}/, "v2 remains selectable");
  assert.match(code, /\{ value: "v1", label: "v1" \}/, "v1 remains selectable");
  assert.match(code, /grow/, "the select grows to fill the toolbar");
  assert.match(code, /<Toolbar>/, "the pair composes inside the shared Toolbar");
});

void describe("VersionToolbar SSR", () => {
  void test("renders the badge and the version field", async () => {
    const { VersionToolbar } = await loadToolbar();
    const html = await renderToHtmlWithVoice(<VersionToolbar />);
    assert.ok(html.includes("Evolving"), "the status badge renders");
    assert.ok(html.includes("Version"), "the version field's label renders");
    assert.ok(html.includes("v3 — Active"), "the active version renders as the current value");
  });
});
