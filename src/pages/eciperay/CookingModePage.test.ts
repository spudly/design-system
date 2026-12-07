/**
 * Contract tests for #871: CookingModePage gains the
 * `cookLogForm` data prop, following the #687 pattern on
 * RecipeDetailPage/RecipesPage — when the host passes the
 * form data, the page renders the DS RatingForm (dark
 * variant) itself in place of the step view, through
 * StepOverlay's panel mode. No host-rendered form UI, and
 * no change to the existing step view.
 *
 * Source scans, like the other page contract tests: the
 * invariant is a per-file property of the source, and the
 * repo has no JS renderer for these components (Chromatic
 * screenshots in CI). Comments are stripped before
 * scanning so prose cannot satisfy the patterns.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode, typeBlock } from "../../../test/sourceRead.js";

const page = readCode("src/pages/eciperay/CookingModePage.tsx");
const stories = readCode("src/pages/eciperay/CookingModePage.stories.tsx");
const pagesBarrel = readCode("src/pages/index.ts");

void test("the cookLogForm prop and its types follow the #687 shape (#871)", () => {
  assert.match(
    page,
    /cookLogForm\?: CookingModePageCookLogForm \| null;/,
    "CookingModePageProps must declare cookLogForm?: CookingModePageCookLogForm | null",
  );
  const values = typeBlock(page, "CookingModePageCookLogFormValues");
  assert.ok(values.includes("rating: 1 | 2 | 3 | 4 | 5 | null;"), "values carry the rating");
  assert.ok(values.includes("notes: string | null;"), "values carry the notes");
  const form = typeBlock(page, "CookingModePageCookLogForm");
  assert.ok(
    form.includes("onSubmit: (values: CookingModePageCookLogFormValues) => void;"),
    "the form carries onSubmit with the values view-model",
  );
  assert.ok(form.includes("onSkip: () => void;"), "the form carries onSkip");
  assert.ok(form.includes("isPending: boolean;"), "the form carries isPending");
  for (const override of [
    "title?: string;",
    "notesPlaceholder?: string;",
    "secondaryLabel?: string;",
  ]) {
    assert.ok(form.includes(override), `the form carries the ${override} copy override`);
  }
  assert.ok(
    !form.includes("recipeId"),
    "no recipeId — unlike RecipesPage there is only one recipe/form on this page",
  );
  assert.match(
    pagesBarrel,
    /type CookingModePageCookLogForm,/,
    "the form type is re-exported from the pages barrel",
  );
  assert.match(
    pagesBarrel,
    /type CookingModePageCookLogFormValues/,
    "the values type is re-exported from the pages barrel",
  );
});

void test("the form branch renders the dark RatingForm before the step guard (#871)", () => {
  assert.match(
    page,
    /import \{ RatingForm \} from "\.\.\/\.\.\/widgets\/form\/RatingForm\.js";/,
    "the page imports the DS RatingForm",
  );
  const formBranch = page.indexOf("if (cookLogForm) {");
  assert.ok(formBranch !== -1, "the page must branch on the cookLogForm data");
  const stepGuard = page.indexOf("stepEntries.at(stepIndex)");
  assert.ok(
    formBranch < stepGuard,
    "the form branch must precede the step/out-of-range rendering — the hosts open the form from Done on any step",
  );
  assert.match(page, /<RatingForm\s+variant="dark"/, "the form renders in its dark variant");
  for (const passThrough of [
    "onSubmit={cookLogForm.onSubmit}",
    "onSkip={cookLogForm.onSkip}",
    "isPending={cookLogForm.isPending}",
    "title={cookLogForm.title}",
    "notesPlaceholder={cookLogForm.notesPlaceholder}",
    "secondaryLabel={cookLogForm.secondaryLabel}",
  ]) {
    assert.ok(page.includes(passThrough), `the form branch passes ${passThrough} through`);
  }
  assert.match(page, /panel=\{\s*<RatingForm/, "the form renders through StepOverlay's panel mode");
});

void test("the step branch is unchanged when the prop is absent (#871)", () => {
  const stepBranch = page.slice(page.indexOf("stepEntries.at(stepIndex)"));
  assert.match(stepBranch, /<StepOverlay/, "the step branch still renders StepOverlay");
  assert.match(stepBranch, /<StepNavControls/, "the step branch still renders StepNavControls");
  assert.ok(!stepBranch.includes("RatingForm"), "no RatingForm in the step branch");
  assert.match(
    stepBranch,
    /stepLabel=\{`Step \$\{stepIndex \+ 1\} of \$\{stepEntries\.length\}`\}/,
  );
  assert.match(stepBranch, /onDone=\{onDone\}/, "the step branch keeps its Done pill callback");
});

void test("a step carries its own optional ingredients panel (#919)", () => {
  const step = typeBlock(page, "CookingModePageStep");
  assert.ok(
    step.includes("ingredients?: CookingModePageIngredients | null;"),
    "CookingModePageStep must declare ingredients?: CookingModePageIngredients | null",
  );
  assert.ok(step.includes("stepNumber: number;"), "the step keeps its number");
  assert.ok(step.includes("body: string;"), "the step keeps its body");
});

void test("the active step's panel wins, with the page-level panel as fallback (#919)", () => {
  assert.ok(
    page.includes("current.ingredients === undefined ? ingredients : current.ingredients"),
    "resolution: a present step field (panel or explicit null) wins; an absent field falls back to the page-level panel",
  );
  assert.match(
    page,
    /heading=\{activeIngredients\.heading\}\s+lines=\{activeIngredients\.lines\}/,
    "the accessory renders the resolved panel through ScaledIngredientsView",
  );
});

void test("the per-step stories pin the changing panel and the explicit-null hide (#919)", () => {
  assert.match(stories, /export const PerStepIngredients/);
  const perStep = stories.slice(stories.indexOf("const perStepIngredients"));
  assert.ok(perStep.includes("ingredients: null"), "one step carries an explicit null panel");
  assert.ok(
    perStep.includes("Mise en place"),
    "the first step carries the host's mise en place group",
  );
  assert.match(stories, /export const StepPanelHidden/);
  const hidden = stories.slice(stories.indexOf("export const StepPanelHidden"));
  assert.ok(
    hidden.includes("stepIndex={2}"),
    "the hidden-panel story sits on the explicit-null step",
  );
  const fallback = stories.slice(
    stories.indexOf("export const WithIngredientsPanel"),
    stories.indexOf("export const NoFooter"),
  );
  assert.ok(
    fallback.includes("ingredients={{"),
    "the fallback story passes only the page-level panel — the no-references full-panel case",
  );
});

void test("the CookLogFormOpen story passes cookLogForm data over a valid step (#871)", () => {
  assert.match(stories, /export const CookLogFormOpen/);
  const story = stories.slice(stories.indexOf("export const CookLogFormOpen"));
  assert.ok(story.includes("cookLogForm={{"), "the story passes cookLogForm data");
  assert.ok(story.includes("isPending: false"), "the story's form is not pending");
  assert.ok(story.includes("stepIndex={1}"), "a valid step sits underneath the form");
});

void test("the page accepts the host's responder handlers for swipe navigation (#982)", () => {
  const props = typeBlock(page, "CookingModePageProps");
  assert.ok(
    props.includes("onResponderGrant?: (event: GestureResponderEvent) => void;"),
    "CookingModePageProps must declare the optional responder grant",
  );
  assert.ok(
    props.includes("onResponderRelease?: (event: GestureResponderEvent) => void;"),
    "CookingModePageProps must declare the optional responder release",
  );
  assert.match(
    page,
    /import type \{ GestureResponderEvent \} from "react-native";/,
    "the handler events are react-native's GestureResponderEvent, the host hook's own type",
  );
});

void test("every page state renders inside SwipeShellView within the full-screen frame (#982)", () => {
  assert.match(
    page,
    /import \{ SwipeShellView \} from "\.\.\/\.\.\/views\/shared\/SwipeShellView\.js";/,
    "the page imports the DS swipe shell",
  );
  const shells =
    page.match(
      /<SwipeShellView onResponderGrant=\{onResponderGrant\} onResponderRelease=\{onResponderRelease\}>/g,
    ) ?? [];
  assert.equal(
    shells.length,
    3,
    "loading, cook-log form, and step states each render in the swipe shell",
  );
  const frames = page.match(/<FullScreenShell>/g) ?? [];
  assert.equal(
    frames.length,
    3,
    "each state keeps its FullScreenShell frame around the swipe shell",
  );
});

void test("the SwipeNavigation story passes the responder handlers over the steps (#982)", () => {
  assert.match(stories, /export const SwipeNavigation/);
  const story = stories.slice(stories.indexOf("function SwipeCooking"));
  assert.ok(story.includes("onResponderGrant={(event) => {"), "the story passes the grant handler");
  assert.ok(
    story.includes("onResponderRelease={(event) => {"),
    "the story passes the release handler",
  );
  assert.ok(
    story.includes("delta > 50"),
    "the story's host-side threshold mirrors the eciperay swipe hook",
  );
});

void test("sectioned steps (#1081): heading rows are not steps, progress counts steps only, the section banner and step title pass through", () => {
  const step = typeBlock(page, "CookingModePageStep");
  assert.ok(step.includes('kind?: "step" | "heading";'), "the step carries the kind discriminator");
  assert.ok(step.includes("title?: string | null;"), "the step carries its optional title");
  assert.ok(
    step.includes("sectionTitle?: string | null;"),
    "the step carries an optional explicit section title",
  );
  assert.ok(page.includes('entry.kind === "heading"'), "heading rows are separated from step rows");
  assert.ok(page.includes("stepEntries.push"), "step entries are built from step rows only");
  assert.ok(
    page.includes("sectionLabel={currentEntry.sectionTitle}"),
    "the section banner passes to the overlay on the current step",
  );
  assert.ok(
    page.includes("stepTitle={current.title ?? null}"),
    "the step title passes to the overlay",
  );
  assert.ok(page.includes("count={stepEntries.length}"), "nav progress counts step rows only");
  assert.ok(stories.includes("SectionedSteps"), "a sectioned story exists");
  assert.ok(stories.includes('kind: "heading"'), "the sectioned story carries heading rows");
});
