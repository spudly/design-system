/**
 * Tests for ChecklistRow (#1032 tranche 6): the checkbox row with
 * a pressable label area, an optional metadata line, and the
 * strikethrough/muted treatment for a checked label.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { ReactNode } from "react";

import "../../../test/registerSvgStub.js";
import { loadInternalDist } from "../../../test/internalDist.js";
import { readCode } from "../../../test/sourceRead.js";
import {
  loadSsrComponentRuntime,
  renderSsr,
  type SsrComponentRuntime,
} from "../../../test/ssrRuntime.js";

const code = readCode("src/widgets/data/ChecklistRow.tsx");

type TestComponent = (props: Record<string, unknown>) => ReactNode;
type Runtime = SsrComponentRuntime<{ ChecklistRow: TestComponent }>;
let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= loadSsrComponentRuntime((dist) => ({
    ChecklistRow: dist.ChecklistRow as TestComponent,
  }));
  return runtimePromise;
}
async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { stripStyle: true });
}

void test("ChecklistRow is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.ChecklistRow, "function", "ChecklistRow must be exported");
});

void test("ChecklistRow toggles through onCheckedChange and styles the checked label", () => {
  assert.match(code, /onCheckedChange\(!checked\)/, "pressing the label area reports the next state");
  assert.match(code, /checked=\{checked\}/, "the checkbox receives the checked state");
  assert.match(
    code,
    /onCheckedChange=\{onCheckedChange\}/,
    "the checkbox reports changes through the same callback",
  );
  assert.match(code, /textDecorationLine: "line-through"/, "a checked label is struck through");
  assert.match(code, /color: "\$textMuted"/, "a checked label is muted");
  assert.match(
    code,
    /\{metadata \? <Text variant="hint">\{metadata\}<\/Text> : null\}/,
    "metadata renders only when given",
  );
  assert.match(code, /accessibilityLabel: label/, "the checkbox's accessible name is the label");
  assert.match(code, /minHeight=\{44\}/, "the row keeps a 44px minimum height");
});

void describe("ChecklistRow SSR", () => {
  void test("renders the label and metadata with an unchecked checkbox", async () => {
    const { ChecklistRow } = await loadRuntime();
    const html = await renderToHtml(
      <ChecklistRow
        label="Buy eggs"
        metadata="Dairy aisle"
        checked={false}
        onCheckedChange={() => null}
      />,
    );
    assert.ok(html.includes("Buy eggs"), "the label renders");
    assert.ok(html.includes("Dairy aisle"), "the metadata line renders");
    assert.match(html, /role="checkbox"/, "a real checkbox renders");
    assert.match(html, /aria-checked="false"/, "an unchecked row announces unchecked");
    assert.ok(html.includes('aria-label="Buy eggs"'), "the checkbox is named by its label");
  });
  void test("a checked row announces checked and shows the check glyph", async () => {
    const { ChecklistRow } = await loadRuntime();
    const html = await renderToHtml(
      <ChecklistRow label="Buy eggs" checked={true} onCheckedChange={() => null} />,
    );
    assert.match(html, /aria-checked="true"/, "a checked row announces checked");
    assert.ok(html.includes("✓"), "the check glyph renders when checked");
    assert.ok(!html.includes("Dairy aisle"), "no metadata renders when none is given");
  });
});
