/**
 * Tests for FieldShell (#1032 tranche 8): the labeled-field
 * shell shared by TextField and SearchField (#587) — the
 * optional visible label associated with the field via
 * htmlFor, the column rhythm, and the render-prop contract
 * handing the inner field the IME composition guard.
 * Internal helper (not a barrel export), loaded directly
 * from dist.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";
import {
  createDistModuleLoader,
  renderToHtml,
  type WidgetComponent as TestComponent,
} from "../../../test/contentFormWidgetsSsr.js";

const code = readCode("src/widgets/form/FieldShell.tsx");

type GuardShape = Record<string, unknown>;

const loadFieldShell = createDistModuleLoader<{ FieldShell: TestComponent }>(
  "widgets/form/FieldShell",
  (mod) => ({ FieldShell: mod.FieldShell as TestComponent }),
);

void test("FieldShell ships in its built internal module", async () => {
  const { FieldShell } = await loadFieldShell();
  assert.equal(typeof FieldShell, "function");
});

void test("the shell owns the label association and the guard call (source)", () => {
  assert.match(code, /<Label htmlFor=\{id\}/, "the label points at the inner field's id");
  assert.match(code, /\{label \? \(/, "the label renders only when one is supplied");
  assert.match(
    code,
    /const guard = useImeCompositionGuard\(\{/,
    "the shell calls the IME composition guard once for its field",
  );
  assert.match(code, /\{children\(guard\)\}/, "the inner field is a render prop receiving the guard");
  assert.match(code, /grow \? \{ grow: true, shrink: true \} : \{\}/, "grow fills the row only on request");
});

void describe("FieldShell SSR", () => {
  void test("renders the label associated with the field id, and the inner field", async () => {
    const { FieldShell } = await loadFieldShell();
    const html = await renderToHtml(
      <FieldShell label="Email address" id="email-field">
        {() => <span>inner input stands here</span>}
      </FieldShell>,
    );
    assert.ok(html.includes("Email address"), "the label renders");
    assert.ok(html.includes('for="email-field"'), "the label's htmlFor targets the field id");
    assert.ok(html.includes("inner input stands here"), "the render-prop content renders");
  });

  void test("without a label, no label renders but the field still does", async () => {
    const { FieldShell } = await loadFieldShell();
    const html = await renderToHtml(
      <FieldShell id="bare-field">{() => <span>bare inner input</span>}</FieldShell>,
    );
    assert.ok(html.includes("bare inner input"), "the inner field renders");
    assert.ok(!html.includes('for="bare-field"'), "no label is emitted without label text");
  });

  void test("the render prop receives the composition guard's handlers and prop spreads", async () => {
    const { FieldShell } = await loadFieldShell();
    let captured: GuardShape | undefined;
    await renderToHtml(
      <FieldShell label="Name" id="name-field">
        {(guard: GuardShape) => {
          captured = guard;
          return <span>guarded input</span>;
        }}
      </FieldShell>,
    );
    assert.ok(captured, "the render prop was called with the guard");
    const guard = captured as GuardShape;
    assert.equal(typeof guard.handleCompositionStart, "function", "composition start is guarded");
    assert.equal(typeof guard.handleCompositionEnd, "function", "composition end is guarded");
    assert.equal(typeof guard.handleSubmitEditing, "function", "submit editing is guarded");
    assert.equal(typeof guard.submitEditingProps, "object", "the submit spread is provided");
    assert.equal(typeof guard.compositionProps, "object", "the composition spread is provided");
  });
});
