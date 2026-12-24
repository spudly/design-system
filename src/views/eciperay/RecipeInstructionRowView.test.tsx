/**
 * Tests for RecipeInstructionRowView (#1032 tranche 9): one
 * editable instruction row rendered directly (the list-level
 * behavior lives in RecipeInstructionListView's test). Pins
 * the .test.steps.md contract: the step number beside the
 * body field named by position, the host-bound handle slot,
 * the remove action gated on its intent, heading rows with
 * no step number, the stepNumber override, and the optional
 * title field. Rendered under the fixture voice through the
 * shared voice runtime.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";
import {
  loadVoiceDistRuntime,
  renderFixtureVoiceSsr,
  type VoiceDistRuntime,
} from "../../../test/ssrRuntime.js";

type RowComponent = (props: Record<string, unknown>) => import("react").ReactNode;
type RowRuntime = VoiceDistRuntime<{ RecipeInstructionRowView: RowComponent }>;

let runtimePromise: Promise<RowRuntime> | undefined;
function loadRuntime(): Promise<RowRuntime> {
  runtimePromise ??= loadVoiceDistRuntime<{ RecipeInstructionRowView: RowComponent }>([
    "RecipeInstructionRowView",
  ]) as Promise<RowRuntime>;
  return runtimePromise;
}

const noop = () => {};

void test("RecipeInstructionRowView is exported from the built internal per-component view surface", async () => {
  const { RecipeInstructionRowView } = await loadRuntime();
  assert.equal(
    typeof RecipeInstructionRowView,
    "function",
    "the row view ships in the built surface",
  );
});

void test("fields render non-editable with no change intent bound (source)", () => {
  const code = readCode("src/views/eciperay/RecipeInstructionRowView.tsx");
  assert.match(
    code,
    /readOnly=\{onBodyChange === undefined\}/,
    "the body field is read-only without its intent",
  );
  assert.match(
    code,
    /readOnly=\{onTitleChange === undefined\}/,
    "the title field is read-only without its intent",
  );
});

void describe("RecipeInstructionRowView SSR", () => {
  void test("a step row renders its number, body, handle, and remove action, named by position", async () => {
    const { h, RecipeInstructionRowView } = await loadRuntime();
    const html = await renderFixtureVoiceSsr(
      h(RecipeInstructionRowView, {
        row: { key: "sear", body: "Sear the chicken until golden." },
        index: 0,
        dragHandle: h("span", null, "GRIP"),
        onBodyChange: noop,
        onRemove: noop,
      }),
    );
    assert.ok(html.includes("1."), "the step number renders beside the field");
    assert.ok(html.includes("Sear the chicken until golden."), "the body renders in its field");
    assert.ok(html.includes("GRIP"), "the host-bound handle renders");
    assert.ok(html.includes("Step 1"), "the field is named by position from the voice");
    assert.ok(html.includes("Remove step 1"), "the remove action is named by position");
    assert.ok(html.includes("Remove"), "the remove label renders");
  });

  void test("without a handle or remove intent, the number and body still render alone", async () => {
    const { h, RecipeInstructionRowView } = await loadRuntime();
    const html = await renderFixtureVoiceSsr(
      h(RecipeInstructionRowView, {
        row: { key: "rest", body: "Rest the dough for ten minutes." },
        index: 1,
        onBodyChange: noop,
      }),
    );
    assert.ok(html.includes("2."), "the position still numbers the row");
    assert.ok(html.includes("Rest the dough for ten minutes."), "the body renders");
    assert.ok(!html.includes("Remove"), "no remove action without its intent");
  });

  void test("an explicit stepNumber overrides the position-derived number", async () => {
    const { h, RecipeInstructionRowView } = await loadRuntime();
    const html = await renderFixtureVoiceSsr(
      h(RecipeInstructionRowView, {
        row: { key: "bake", body: "Bake until set." },
        index: 0,
        stepNumber: 4,
        onBodyChange: noop,
        onRemove: noop,
      }),
    );
    assert.ok(html.includes("4."), "the supplied step number renders");
    assert.ok(!html.includes("1."), "the position number does not leak through");
    assert.ok(html.includes("Step 4"), "the field name follows the step number, not the position");
  });

  void test("a heading row renders its text field with no step number", async () => {
    const { h, RecipeInstructionRowView } = await loadRuntime();
    const html = await renderFixtureVoiceSsr(
      h(RecipeInstructionRowView, {
        row: { key: "crust-h", kind: "heading", body: "For the crust" },
        index: 0,
        onBodyChange: noop,
        onRemove: noop,
      }),
    );
    assert.ok(html.includes("For the crust"), "the heading text renders");
    assert.ok(html.includes("Section heading 1"), "the heading field is named as a heading");
    assert.ok(
      html.includes("Remove section heading 1"),
      "the heading remove action is named as a heading",
    );
    assert.ok(!html.includes("Step 1"), "a heading never takes a step name");
  });

  void test("a step title renders above the body only when titled or title-editable", async () => {
    const { h, RecipeInstructionRowView } = await loadRuntime();
    const titled = await renderFixtureVoiceSsr(
      h(RecipeInstructionRowView, {
        row: { key: "mix", title: "Mix the dough", body: "Whisk the flour and salt." },
        index: 0,
        onBodyChange: noop,
      }),
    );
    assert.ok(
      titled.includes("Mix the dough"),
      "a recorded title renders read-only above the body",
    );
    assert.ok(
      titled.indexOf("Mix the dough") < titled.indexOf("Whisk the flour and salt."),
      "the title precedes the body",
    );
    const untitled = await renderFixtureVoiceSsr(
      h(RecipeInstructionRowView, {
        row: { key: "mix", body: "Whisk the flour and salt." },
        index: 0,
        onBodyChange: noop,
      }),
    );
    assert.ok(
      !untitled.includes("Step title (optional)"),
      "no title field for an untitled, non-editable row",
    );
    const editable = await renderFixtureVoiceSsr(
      h(RecipeInstructionRowView, {
        row: { key: "mix", body: "Whisk the flour and salt." },
        index: 0,
        onBodyChange: noop,
        onTitleChange: noop,
      }),
    );
    assert.ok(editable.includes("Step 1 title"), "the title intent alone surfaces the title field");
  });
});
