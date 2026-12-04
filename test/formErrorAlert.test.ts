/**
 * Contract tests for #329 (Stephen's decision, Option B): form-level
 * errors are announced to screen readers by rendering them through
 * the Alert component with severity "error" — Alert's error severity
 * carries the assertive alert role (pinned in Alert.test.ts) —
 * instead of a plain error-variant Text line with no live-region
 * semantics.
 *
 * Converted from source scans to runtime checks in #981: every
 * in-scope form, panel, and page is SSR-rendered against the built
 * output with a sentinel error, and the rendered output must carry
 * the sentinel inside an alert region (`role="alert"`); rendered
 * without the error, no alert region appears. That is the
 * observable contract — a plain error-variant Text line carries no
 * live-region role and would fail it.
 *
 * The pins:
 * - every DS form component with a form-level `error` prop renders
 *   it through Alert (NutritionGoalsForm and the four auth forms —
 *   the auth forms through their shared AuthFormSubmit tail), as
 *   does AccessTokensPanel for its panel-level operation error;
 * - every page-level error line of the same shape (an `error` /
 *   `submitError` prop) goes through Alert too, including both of
 *   AiSessionPage's branches and RecipeFormPage's submitError;
 * - field-level errors render through the shared FieldError (an
 *   Alert at error severity) keeping their errorId wiring (#472,
 *   generalized to all controls by #804): the control describes
 *   itself by `${id}-error` and the alert carries that id.
 *
 * Runtime assertions run against the built output: `npm run
 * build` first (the `test` script does both).
 */
import "./registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReactNode } from "react";

import { loadInternalDist } from "./internalDist.js";
import { renderSsr } from "./ssrRuntime.js";

type TestComponent = import("react").ComponentType<Record<string, unknown>>;

const noop = () => {
  /* noop */
};
const ERR_F = { error: "SENT form error" };
const ERR_P = { error: "SENT page error" };

/** Sets each named callback prop on `props` to the shared noop; returns `props`. */
function noops(props: Record<string, unknown>, names: string[]) {
  for (const name of names) props[name] = noop;
  return props;
}

/** Controlled-field props: each value plus its `on<Field>Change` noop, and a bare `onSubmit`. */
function mkProps(values: Record<string, string>, extra: Record<string, unknown> = {}) {
  const props: Record<string, unknown> = { onSubmit: noop, ...extra };
  for (const [field, value] of Object.entries(values)) {
    props[field] = value;
    props[`on${field.charAt(0).toUpperCase()}${field.slice(1)}Change`] = noop;
  }
  return props;
}

let distPromise: Promise<Record<string, unknown>> | undefined;
function loadDist(): Promise<Record<string, unknown>> {
  distPromise ??= loadInternalDist();
  return distPromise;
}

async function render(element: ReactNode): Promise<string> {
  return renderSsr(element, { voice: true, stripStyle: true });
}

async function renderDist(name: string, props: Record<string, unknown>): Promise<string> {
  const { createElement } = await import("react");
  const dist = await loadDist();
  return render(createElement(dist[name] as TestComponent, props));
}

async function renderPage(name: string, props: Record<string, unknown>): Promise<string> {
  const { createElement } = await import("react");
  const module = (await import(`../dist/pages/eciperay/${name}.js`)) as Record<string, unknown>;
  return render(createElement(module[name] as TestComponent, props));
}

function assertAlertError(html: string, errorText: string, context: string) {
  assert.ok(html.includes(errorText), `${context}: the error text renders`);
  assert.ok(
    html.includes('role="alert"'),
    `${context}: the error renders through an Alert (role="alert")`,
  );
}

const goalRanges: [string, number | null, number | null][] = [
  ["calories", 1900, 2100],
  ["proteinG", 130, 150],
];
goalRanges.push(["carbsG", 200, 240], ["fatG", 60, 80], ["satietyScore", null, null]);
const goals: Record<string, unknown> = {};
for (const [key, min, max] of goalRanges) {
  goals[`${key}Min`] = min;
  goals[`${key}Max`] = max;
}
const panelProps: Record<string, unknown> = {
  tokens: [],
  tokenName: "",
  createdSecret: null,
  ...ERR_F,
};
noops(panelProps, ["onTokenNameChange", "onCreate", "onDismissSecret", "onRevoke"]);

const FORM_CASES: { name: string; props: Record<string, unknown> }[] = [
  { name: "NutritionGoalsForm", props: { goals, onChange: noop, onSave: noop, ...ERR_F } },
  { name: "SignInForm", props: { ...mkProps({ email: "", password: "" }), ...ERR_F } },
  {
    name: "SignUpForm",
    props: { ...mkProps({ displayName: "", email: "", password: "" }), ...ERR_F },
  },
  { name: "ForgotPasswordForm", props: { ...mkProps({ email: "" }), ...ERR_F } },
  { name: "ResetPasswordForm", props: { ...mkProps({ password: "" }), ...ERR_F } },
  { name: "AccessTokensPanel", props: panelProps },
];

for (const { name, props } of FORM_CASES) {
  void test(`${name} renders its form-level error through Alert (assertive)`, async () => {
    const html = await renderDist(name, props);
    assertAlertError(html, "SENT form error", name);
    const cleanProps = { ...props };
    delete cleanProps.error;
    const clean = await renderDist(name, cleanProps);
    assert.ok(
      !clean.includes('role="alert"'),
      `${name}: no alert region renders without the error prop`,
    );
  });
}

const reviewProps: Record<string, unknown> = {
  versionLabel: "v1",
  preview: { title: "Soup" },
  busy: false,
};
Object.assign(reviewProps, { acceptPending: false, editsPending: false, ...ERR_P });
noops(reviewProps, ["onAccept", "onStartEdits"]);
const feedbackProps: Record<string, unknown> = {
  message: "",
  replyEmail: "",
  isBug: false,
  ...ERR_P,
};
noops(feedbackProps, ["onMessageChange", "onReplyEmailChange", "onIsBugChange", "onSubmit"]);
const mealProps: Record<string, unknown> = { title: "", notes: "", searchText: "", ...ERR_P };
Object.assign(mealProps, { searchResults: [], selectedRecipes: [], servingsByRecipeId: {} });
noops(mealProps, ["onTitleChange", "onNotesChange", "onSearchTextChange", "onSelectRecipe"]);
noops(mealProps, ["onRemoveRecipe", "onServingsChange", "onSubmit"]);
const mealPlanProps: Record<string, unknown> = { title: "", notes: "", ...ERR_P };
Object.assign(mealPlanProps, { startsOn: "2026-11-02", endsOn: "2026-11-09", searchText: "" });
Object.assign(mealPlanProps, {
  searchResults: [],
  selectedEntries: [],
  quantityByKey: {},
  servingsByRecipeId: {},
});
noops(mealPlanProps, ["onTitleChange", "onNotesChange", "onStartsOnChange", "onEndsOnChange"]);
noops(mealPlanProps, ["onSearchTextChange", "onSelectEntry", "onRemoveEntry", "onQuantityChange"]);
noops(mealPlanProps, ["onRecipeServingsChange", "onSubmit"]);

const PAGE_CASES: { name: string; props: Record<string, unknown> }[] = [
  { name: "ImportImagePage", props: { onPickCamera: noop, onPickLibrary: noop, ...ERR_P } },
  { name: "ImportTextPage", props: { onSubmit: noop, ...ERR_P } },
  { name: "ImportUrlPage", props: { url: "", onUrlChange: noop, onSubmit: noop, ...ERR_P } },
  { name: "ImportReviewPage", props: reviewProps },
  { name: "FeedbackPage", props: feedbackProps },
  { name: "MealFormPage", props: mealProps },
  { name: "MealPlanFormPage", props: mealPlanProps },
];

for (const { name, props } of PAGE_CASES) {
  void test(`${name} renders its page-level error through Alert`, async () => {
    const html = await renderPage(name, props);
    assertAlertError(html, "SENT page error", name);
  });
}

void test("AiSessionPage renders its error through Alert in both branches", async () => {
  const fixtures = (await import("../dist/pages/shared/fixtures.js")) as Record<string, unknown>;
  const base: Record<string, unknown> = {
    config: fixtures.aiSessionGenerateConfigFixture,
    ...ERR_P,
  };
  Object.assign(base, { prompt: "", followUp: "", busy: false });
  noops(base, ["onPromptChange", "onFollowUpChange", "onStart", "onSendMessage"]);
  noops(base, ["onApprovePlan", "onFinalize", "onCancel", "onEmptyCancel"]);
  const noSession = await renderPage("AiSessionPage", { ...base, session: null });
  assertAlertError(noSession, "SENT page error", "AiSessionPage (no session)");
  const active = await renderPage("AiSessionPage", {
    ...base,
    session: fixtures.aiSessionPlanningFixture,
  });
  assertAlertError(active, "SENT page error", "AiSessionPage (active session)");
});

void test("RecipeFormPage renders its submitError through Alert", async () => {
  const recipeProps = mkProps({ title: "Soup", description: "", servings: "4", prepTimeMin: "" });
  Object.assign(recipeProps, mkProps({ cookTimeMin: "", sourceUrl: "" }));
  Object.assign(recipeProps, { tagOptions: [], tagIds: [], onTagIdsChange: noop });
  Object.assign(recipeProps, { submitLabel: "Save recipe", submitError: "SENT submit error" });
  const html = await renderPage("RecipeFormPage", recipeProps);
  assertAlertError(html, "SENT submit error", "RecipeFormPage");
});

const selectExtra = { options: [{ value: "a", label: "A" }], value: "a", onValueChange: noop };
const colorExtra = { colors: ["blue", "green"], value: "blue", onChange: noop };
const FIELD_CASES: [string, string, string, Record<string, unknown>][] = [
  ["TextField", "field-text", "Title", { value: "", onChangeText: noop }],
  ["TextAreaField", "field-area", "Notes", { value: "", onChangeText: noop }],
  ["SelectField", "field-select", "Choice", selectExtra],
  ["CheckboxField", "field-check", "Agree", { checked: false, onCheckedChange: noop }],
  ["ColorPickerField", "field-color", "Color", colorExtra],
];

for (const [name, id, label, extra] of FIELD_CASES) {
  void test(`${name} renders its field error through FieldError with its errorId wiring (#804)`, async () => {
    const props = { id, label, ...extra, error: "SENT field error" };
    const html = await renderDist(name, props);
    assertAlertError(html, "SENT field error", name);
    const errorId = `${id}-error`;
    assert.ok(html.includes(`id="${errorId}"`), `${name}: the alert carries the field's error id`);
    const describedBy = `aria-describedby="${errorId}"`;
    assert.ok(
      html.includes(describedBy),
      `${name}: the control describes itself by the error id (the swatch group's wiring for ColorPickerField, #472)`,
    );
  });
}
