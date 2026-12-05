/**
 * Contract tests for #1056: RecipeTipsEditorView, the recipe
 * form's tips-editor surface — the section eciperay's
 * RecipeForm renders host-side with Tamagui (headings, one
 * input per tip, move/remove rows) because "the DS form page
 * has no tips slot." The DS surface is a named exception to
 * the pages-only rule (the #671 / #876 / #982 / #983 form):
 * the editor view and its prop types are exported from the
 * package root so hosts mount the editor from @spudly/ui and
 * delete the host-side section.
 *
 * Source scans, like the other view contract tests: the
 * invariant is a per-file property of the source, and the
 * repo has no JS renderer for these components (Chromatic
 * screenshots in CI). Comments are stripped before scanning
 * so prose cannot satisfy the patterns.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode, typeBlock } from "../../../test/sourceRead.js";

const editor = readCode("src/views/eciperay/RecipeTipsEditorView.tsx");
const rowView = readCode("src/views/eciperay/RecipeTipRowView.tsx");
const editorStories = readCode("src/views/eciperay/RecipeTipsEditorView.stories.tsx");
const rowStories = readCode("src/views/eciperay/RecipeTipRowView.stories.tsx");
const root = readCode("src/index.ts");
const viewsBarrel = readCode("src/views/index.ts");
const voice = readCode("src/voice/Voice.tsx");

void test("the editor props are rows, labels, and intents — nothing styling-shaped (#1056)", () => {
  const props = typeBlock(editor, "RecipeTipsEditorViewProps");
  assert.ok(props.includes("rows: RecipeTipRow[];"), "the tips cross as keyed row view-models");
  assert.ok(props.includes("label?: string;"), "the section label is overridable");
  assert.ok(props.includes("emptyMessage?: string;"), "the empty message is overridable");
  assert.ok(props.includes("addLabel?: string;"), "the add label is overridable");
  assert.ok(props.includes("onAdd?: () => void;"), "the add intent is a bare callback");
  assert.ok(
    props.includes("onTextChange?: (rowKey: string, value: string) => void;"),
    "text changes report the row key and the new text",
  );
  assert.ok(
    props.includes("onMove?: (rowKey: string, direction: RecipeTipMoveDirection) => void;"),
    "moves report the row key and the direction",
  );
  assert.ok(props.includes("onRemove?: (rowKey: string) => void;"), "removals report the row key");
  for (const stylingProp of [
    "style",
    "className",
    "backgroundColor",
    "color",
    "fontSize",
    "padding",
    "margin",
  ]) {
    assert.ok(!props.includes(`${stylingProp}:`), `no ${stylingProp} prop — semantic props only`);
    assert.ok(!props.includes(`${stylingProp}?:`), `no optional ${stylingProp} prop either`);
  }
});

void test("the row props are the row, its position, its move boundaries, and intents (#1056)", () => {
  const props = typeBlock(rowView, "RecipeTipRowViewProps");
  assert.ok(props.includes("row: RecipeTipRow;"), "the row crosses as its view-model");
  assert.ok(props.includes("index: number;"), "the position names the row's field and actions");
  assert.ok(
    props.includes("canMoveUp?: boolean | undefined;"),
    "the move-up boundary crosses as a prop",
  );
  assert.ok(
    props.includes("canMoveDown?: boolean | undefined;"),
    "the move-down boundary crosses as a prop",
  );
  assert.ok(
    props.includes("onTextChange?: (rowKey: string, value: string) => void;"),
    "text changes report the row key and the new text",
  );
  assert.ok(
    props.includes("onMove?: (rowKey: string, direction: RecipeTipMoveDirection) => void;"),
    "moves report the row key and the direction",
  );
  assert.ok(props.includes("onRemove?: (rowKey: string) => void;"), "removals report the row key");
  for (const stylingProp of [
    "style",
    "className",
    "backgroundColor",
    "color",
    "fontSize",
    "padding",
    "margin",
  ]) {
    assert.ok(!props.includes(`${stylingProp}:`), `no ${stylingProp} prop — semantic props only`);
    assert.ok(!props.includes(`${stylingProp}?:`), `no optional ${stylingProp} prop either`);
  }
});

void test("the row view-model is a key plus text, and the move direction is up or down (#1056)", () => {
  const row = typeBlock(rowView, "RecipeTipRow");
  assert.ok(row.includes("key: string;"), "the row carries the host's stable key");
  assert.ok(row.includes("text: string;"), "the row carries the tip's text");
  assert.ok(
    rowView.includes('export type RecipeTipMoveDirection = "up" | "down";'),
    "the move direction vocabulary is up | down",
  );
});

void test("the editor composes the shared list-section chrome and the row view (#1056)", () => {
  assert.ok(
    editor.includes('import { LabeledListSection } from "./LabeledListSection.js";'),
    "the editor composes the recipe form lists' shared section chrome",
  );
  assert.ok(
    editor.includes("<LabeledListSection"),
    "the editor renders through the section chrome",
  );
  assert.ok(editor.includes("<RecipeTipRowView"), "the editor renders one row view per tip");
  assert.ok(
    !editor.includes('from "tamagui"'),
    "no raw Tamagui — the DS widgets own the rendering",
  );
  assert.ok(!editor.includes("style="), "no inline style channel");
});

void test("the row composes the DS field and buttons and owns no styling (#1056)", () => {
  assert.ok(
    rowView.includes('import { TextField } from "../../widgets/form/TextField.js";'),
    "the row's input is the DS TextField",
  );
  assert.ok(
    rowView.includes('import { Button } from "../../widgets/actions/Button.js";'),
    "the row's actions are the DS Button",
  );
  assert.ok(rowView.includes("<TextField"), "the row renders its tip through TextField");
  assert.ok(
    rowView.includes('import { ButtonRow } from "../../widgets/actions/ButtonRow.js";'),
    "the row's actions compose in a ButtonRow under the field, so the field keeps the row's full width",
  );
  assert.ok(rowView.includes("<ButtonRow>"), "the row renders its actions in the ButtonRow");
  assert.ok(!rowView.includes('from "tamagui"'), "no raw Tamagui input or pressable");
  assert.ok(!rowView.includes("style="), "no inline style channel");
  assert.ok(!rowView.includes("YStack"), "the host's Tamagui stack does not reappear");
  assert.ok(!rowView.includes("XStack"), "the host's Tamagui row does not reappear");
});

void test("labels and accessible names come from the voice object, with prop overrides on the editor (#1056)", () => {
  assert.ok(voice.includes("recipeTipsEditorView: {"), "the voice carries the editor's slots");
  assert.ok(voice.includes("recipeTipRowView: {"), "the voice carries the row's slots");
  assert.ok(
    editor.includes("labelProp ?? voice.recipeTipsEditorView.label"),
    "the section label defaults from the voice",
  );
  assert.ok(
    editor.includes("emptyMessageProp ?? voice.recipeTipsEditorView.emptyMessage"),
    "the empty message defaults from the voice",
  );
  assert.ok(
    editor.includes("addLabelProp ?? voice.recipeTipsEditorView.addLabel"),
    "the add label defaults from the voice",
  );
  assert.ok(
    rowView.includes("voice.recipeTipRowView.tipLabel(position)"),
    "the tip field is named by position from the voice",
  );
  assert.ok(
    rowView.includes("voice.recipeTipRowView.removeTipLabel(position)"),
    "the remove action is named by position from the voice",
  );
});

void test("moves report direction, boundary rows disable the impossible move, and actions render only with their intents (#1056)", () => {
  assert.ok(editor.includes("canMoveUp={index > 0}"), "the first row cannot move up");
  assert.ok(
    editor.includes("canMoveDown={index < rows.length - 1}"),
    "the last row cannot move down",
  );
  assert.ok(rowView.includes('onMove(row.key, "up")'), "move up reports the row key and direction");
  assert.ok(
    rowView.includes('onMove(row.key, "down")'),
    "move down reports the row key and direction",
  );
  assert.ok(rowView.includes("disabled={!canMoveUp}"), "the impossible move-up renders disabled");
  assert.ok(
    rowView.includes("disabled={!canMoveDown}"),
    "the impossible move-down renders disabled",
  );
  assert.ok(
    rowView.includes("readOnly={onTextChange === undefined}"),
    "no change intent, no editable field",
  );
  assert.ok(
    editor.includes("{...(onAdd ? { onAdd } : {})}"),
    "the add action renders only with its intent",
  );
});

void test("the editor is exported from the views barrel and the package root; the row view stays barrel-only (#1056)", () => {
  assert.match(viewsBarrel, /RecipeTipsEditorView/, "the views barrel exports the editor");
  assert.match(
    viewsBarrel,
    /type RecipeTipsEditorViewProps/,
    "the views barrel exports its prop type",
  );
  assert.match(viewsBarrel, /RecipeTipRowView/, "the views barrel exports the row view");
  assert.match(
    root,
    /RecipeTipsEditorView,\s+type RecipeTipMoveDirection,\s+type RecipeTipRow,\s+type RecipeTipsEditorViewProps,\s+\} from "\.\/views\/eciperay\/RecipeTipsEditorView\.js";/,
    "the package root re-exports the editor and its types as the #1056 named exception",
  );
  assert.ok(
    !/RecipeTipRowView[\s\S]{0,120}from "\.\/views\/eciperay\/RecipeTipRowView\.js";/.test(root),
    "the row view is not re-exported from the package root — the editor is the host surface",
  );
});

void test("the stories pin the populated, empty, single-tip, read-only, and boundary states (#1056)", () => {
  assert.match(editorStories, /export const Default/);
  assert.match(editorStories, /export const Empty/);
  assert.match(editorStories, /export const SingleTip/);
  assert.match(editorStories, /export const WithoutIntents/);
  assert.match(rowStories, /export const Default/);
  assert.match(rowStories, /export const FirstRow/);
  assert.match(rowStories, /export const LastRow/);
  const first = rowStories.slice(rowStories.indexOf("export const FirstRow"));
  assert.ok(first.includes("canMoveUp={false}"), "the first-row story disables move up");
  const last = rowStories.slice(rowStories.indexOf("export const LastRow"));
  assert.ok(last.includes("canMoveDown={false}"), "the last-row story disables move down");
});
