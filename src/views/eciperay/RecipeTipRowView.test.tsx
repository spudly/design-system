/**
 * Tests for RecipeTipRowView (#1032 tranche 9): one editable
 * recipe tip rendered directly — its text field named by
 * position from the voice object, the host-bound handle
 * slot, and the remove action (right of the field, gated on
 * its intent), per the .test.steps.md contract. The editor's
 * source-level contract stays in RecipeTipsEditorView's
 * test; this file pins the row's rendered behavior under
 * the fixture voice.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  loadVoiceDistRuntime,
  renderFixtureVoiceSsr,
  type VoiceDistRuntime,
} from "../../../test/ssrRuntime.js";

type TipComponent = (props: Record<string, unknown>) => import("react").ReactNode;
type TipRuntime = VoiceDistRuntime<{ RecipeTipRowView: TipComponent }>;

let runtimePromise: Promise<TipRuntime> | undefined;
function loadRuntime(): Promise<TipRuntime> {
  runtimePromise ??= loadVoiceDistRuntime<{ RecipeTipRowView: TipComponent }>([
    "RecipeTipRowView",
  ]) as Promise<TipRuntime>;
  return runtimePromise;
}

const noop = () => {};

void test("RecipeTipRowView is exported from the built internal per-component view surface", async () => {
  const { RecipeTipRowView } = await loadRuntime();
  assert.equal(typeof RecipeTipRowView, "function", "the tip row view ships in the built surface");
});

void describe("RecipeTipRowView SSR", () => {
  void test("the default story shape: tip text in its field, handle beside it, remove to the right", async () => {
    const { h, RecipeTipRowView } = await loadRuntime();
    const html = await renderFixtureVoiceSsr(
      h(RecipeTipRowView, {
        row: { key: "rest", text: "Let the chicken rest 5 minutes before slicing." },
        index: 0,
        dragHandle: h("span", null, "GRIP"),
        onTextChange: noop,
        onRemove: noop,
      }),
    );
    assert.ok(
      html.includes("Let the chicken rest 5 minutes before slicing."),
      "the tip text renders",
    );
    assert.ok(html.includes("GRIP"), "the drag handle renders");
    assert.ok(html.includes("Tip 1"), "the field is named by position from the voice");
    assert.ok(html.includes("Remove tip 1"), "the remove action is named by position");
    assert.ok(
      html.indexOf("Let the chicken rest") < html.indexOf("Remove tip 1"),
      "the remove action sits after the field in the row",
    );
    assert.ok(!html.includes("Move"), "no move buttons — reordering is drag only");
  });

  void test("without a drag handle the field and remove action still render", async () => {
    const { h, RecipeTipRowView } = await loadRuntime();
    const html = await renderFixtureVoiceSsr(
      h(RecipeTipRowView, {
        row: { key: "plates", text: "Warm the plates before serving." },
        index: 2,
        onTextChange: noop,
        onRemove: noop,
      }),
    );
    assert.ok(html.includes("Warm the plates before serving."), "the tip text renders");
    assert.ok(html.includes("Tip 3"), "the field name follows the row's position");
    assert.ok(html.includes("Remove tip 3"), "the remove name follows the row's position");
  });

  void test("no remove action renders without its intent, and an empty tip renders an empty field", async () => {
    const { h, RecipeTipRowView } = await loadRuntime();
    const html = await renderFixtureVoiceSsr(
      h(RecipeTipRowView, {
        row: { key: "fresh", text: "" },
        index: 0,
        dragHandle: h("span", null, "GRIP"),
        onTextChange: noop,
      }),
    );
    assert.ok(!html.includes("Remove"), "no remove action without onRemove");
    assert.ok(html.includes("Tip 1"), "the empty field is still named by position");
    assert.ok(html.includes("GRIP"), "the handle renders for the empty row too");
  });
});
