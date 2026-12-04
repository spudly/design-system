/* eslint-disable max-lines -- one test suite per module; its cases share fixtures and helpers and read as a single spec (#902 T4) */
/**
 * Page-variant parity tests for RecipeDetailPage
 * (spudly/design-system#1013).
 *
 * Why this file exists: DS #974's guest-steps gap — the #721
 * redesign gave the owner form StepList's numeral presentation,
 * but the guest form's instructions section never opted in, so
 * guests kept the old step cards for over a week in production
 * while the owner form showed the new design. Two forms of the
 * "same" page, one design change applied to only one of them,
 * and nothing in CI noticed.
 *
 * The rule these tests enforce: sections the two forms are
 * supposed to SHARE — instructions presentation, the ingredient
 * rows and their servings/scale controls, and the overview's
 * meta treatment — render with identical presentation across
 * the owner form and both guest forms (signed-in non-owner and
 * signed-out). A design change applied to one form fails here
 * until the other form matches, or the difference is recorded
 * as an explicit divergence in RECORDED_DIVERGENCES below with
 * its reason.
 *
 * How parity is asserted (never by reading source): the page
 * is called against the built output and the element trees it
 * returns are expanded through the hook-free section panels to
 * capture the presentation props each form hands the shared
 * widgets (StepList, MarkableRow, MetadataBadge); the SSR
 * output of both forms is compared for the sections whose
 * presentation is computed inside a shared view panel (the
 * guest overview and ingredients panels own hooks, so their
 * rendered output — not their internals — is the capture).
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadPageRuntime } from "../../../test/pageRuntime.js";

// ---------------------------------------------------------------------------
// Shared fixture: the SAME recipe data feeds every form. The
// forms' overview view-models carry different fields by design
// (see RECORDED_DIVERGENCES), so each form's props are composed
// from these shared values.
// ---------------------------------------------------------------------------

const parityTitle = "Tuscan Chicken";
const parityServingsLabel = "4";
const parityTags = [{ id: "tag-1", label: "Weeknight" }];

const paritySteps = [
  { id: "step-2", stepNumber: 2, body: "Sear the chicken until golden." },
  { id: "step-1", stepNumber: 1, body: "Pat the chicken dry and season it." },
  { id: "step-3", stepNumber: 3, body: "Rest for five minutes before slicing." },
];

const parityIngredientRows = [
  { id: "ing-1", label: "2 chicken breasts" },
  { id: "ing-2", label: "1 tsp smoked paprika", isOptional: true },
  { id: "ing-3", label: "200g cherry tomatoes", isMissing: true },
];

function parityIngredientsView(): Record<string, unknown> {
  return {
    servings: 4,
    onServingsChange: () => {
      /* noop */
    },
    scaleValue: "1",
    onScaleChange: () => {
      /* noop */
    },
    onIngredientPress: () => {
      /* noop */
    },
    ingredients: parityIngredientRows,
  };
}

function parityOwnerProps(): Record<string, unknown> {
  return {
    state: "ready",
    overview: {
      title: parityTitle,
      servingsLabel: parityServingsLabel,
      categoryLabel: "Mains",
      totalTimeLabel: "45m",
      cookingHref: "/recipes/1/cook",
      tags: parityTags,
    },
    ingredients: parityIngredientsView(),
    instructions: { instructions: paritySteps },
    history: { cookLogs: [] },
    nutrition: {
      state: "unavailable",
      onEstimatePress: () => {
        /* noop */
      },
    },
  };
}

function parityGuestProps(viewer: "signedIn" | "signedOut"): Record<string, unknown> {
  return {
    state: "ready",
    viewer,
    overview: {
      title: parityTitle,
      servingsLabel: parityServingsLabel,
      prepTimeLabel: "15m",
      cookTimeLabel: "30m",
      tags: parityTags,
    },
    ingredients: parityIngredientsView(),
    instructions: { instructions: paritySteps },
  };
}

// ---------------------------------------------------------------------------
// Explicit divergences — the escape hatch (#1013). A shared
// section may differ across forms ONLY when the difference is
// recorded here with its reason; the parity tests below pin
// everything not listed here. Adding a divergence is a design
// decision: it names what differs and why it is intentional.
// ---------------------------------------------------------------------------

const RECORDED_DIVERGENCES: readonly { section: string; divergence: string }[] = [
  {
    section: "overview meta parts",
    divergence:
      "The owner overview view-model carries category + total time, the guest's carries prep + cook times, so the two MetadataBadge pills compose different parts (owner: 'Mains • 45m • Serves 4'; guest: 'Servings 4 • Prep 15m • Cook 30m'). Parity pins the treatment — exactly one MetadataBadge pill above the title, carrying the servings value — not identical part lists.",
  },
  {
    section: "servings/scale controls placement",
    divergence:
      "The owner form renders the servings stepper and scale selector in its details panel below Start Cooking; the guest form renders them inside the shared ingredients panel below the ingredient rows (#974). Same controls, labels, and options in both forms — different placement.",
  },
  {
    section: "form-only sections",
    divergence:
      "Owner-only sections (warnings, actions, history, nutrition) and guest-only sections (ratings/comments in the scroll tail, cooking-tip lines last) are not shared sections and are out of parity scope.",
  },
];

// ---------------------------------------------------------------------------
// Element-tree capture helpers (the RecipeDetailPage.test.ts
// behavior-test pattern): walk the tree the page function
// returns, expanding hook-free section panels by calling them.
// ---------------------------------------------------------------------------

type ParityElement = { type: unknown; props: Record<string, unknown> };

function findParityElements(node: unknown, out: ParityElement[] = []): ParityElement[] {
  if (node === null || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    for (const child of node) findParityElements(child, out);
    return out;
  }
  const element = node as ParityElement;
  if ("type" in element && "props" in element) {
    out.push(element);
    findParityElements(element.props.children, out);
  }
  return out;
}

type ParityKit = {
  runtime: Record<string, unknown>;
  React: { createElement: (...args: unknown[]) => unknown };
  renderToHtml: (element: unknown) => Promise<string>;
};

function loadParityRuntime(): Promise<Record<string, unknown>> {
  return loadPageRuntime(async () => {
    const pages = (await import("../../../dist/pages/eciperay/RecipeDetailPage.js")) as Record<
      string,
      unknown
    >;
    return { RecipeDetailPage: pages.RecipeDetailPage };
  });
}

async function parityKit(): Promise<ParityKit> {
  const runtime = await loadParityRuntime();
  return {
    runtime,
    React: runtime.React as ParityKit["React"],
    renderToHtml: runtime.renderToHtml as ParityKit["renderToHtml"],
  };
}

type PageFn = (props: Record<string, unknown>) => unknown;

/** The StepList element a form's instructions section renders,
 * captured by expanding the section panel element the page
 * returns (both panels are hook-free — see InstructionsPanel's
 * note in the page source). */
function captureStepList(
  runtime: Record<string, unknown>,
  pageTree: unknown,
  form: string,
): ParityElement {
  const section = findParityElements(pageTree).find(
    (element) => Array.isArray(element.props.instructions),
  );
  assert.ok(section, `${form}: the page renders an instructions section`);
  const expanded = (section.type as PageFn)(section.props);
  const stepLists = findParityElements(expanded).filter(
    (element) => element.type === runtime.StepList,
  );
  assert.equal(stepLists.length, 1, `${form}: the instructions section renders one StepList`);
  return stepLists[0];
}

/** The servings/scale-relevant presentation of a form's
 * ingredient rows, captured from the MarkableRow elements the
 * owner form's ingredients panel renders. */
function captureOwnerIngredientRows(pageTree: unknown): Record<string, unknown>[] {
  const panel = findParityElements(pageTree).find(
    (element) =>
      element.props.ingredients !== undefined &&
      !Array.isArray(element.props.ingredients) &&
      element.props.overview === undefined,
  );
  assert.ok(panel, "owner form: the page renders an ingredients panel");
  const expanded = (panel.type as PageFn)(panel.props);
  return findParityElements(expanded)
    .filter((element) => typeof element.props.label === "string" && "isMarked" in element.props)
    .map((element) => ({
      label: element.props.label,
      isMarked: element.props.isMarked,
      trailingNote: element.props.trailingNote ?? null,
      pressable: typeof element.props.onPress === "function",
    }));
}

/** Visible text of an SSR page: style blocks and tags removed,
 * whitespace collapsed — the sequence a reader (or a screen
 * reader's text walk) meets. */
function visibleText(html: string): string {
  return html
    .replaceAll(/<style[^>]*>[\s\S]*?<\/style>/g, " ")
    .replaceAll(/<[^>]+>/g, " ")
    .replaceAll("&amp;", "&")
    .replaceAll(/\s+/g, " ")
    .trim();
}

/** The rendered step sequence of a form: each numeral StepList
 * row's "N." marker paired with its step body, in render order. */
function renderedStepSequence(text: string): { number: string; body: string }[] {
  const sequence: { number: string; body: string }[] = [];
  const pattern = /([123])\s*\.\s*(Pat the chicken dry and season it\.|Sear the chicken until golden\.|Rest for five minutes before slicing\.)/g;
  for (const match of text.matchAll(pattern)) {
    sequence.push({ number: match[1], body: match[2] });
  }
  return sequence;
}

/** Positions of each needle in the text, in needle order; a
 * missing needle fails with the form named. */
function positionsOf(text: string, needles: string[], form: string): number[] {
  return needles.map((needle) => {
    const at = text.indexOf(needle);
    assert.ok(at !== -1, `${form}: renders ${JSON.stringify(needle)}`);
    return at;
  });
}

// ---------------------------------------------------------------------------
// Instructions parity — the #974 regression pin.
// ---------------------------------------------------------------------------

void test("parity: owner and guest forms hand StepList identical presentation props (#1013)", async () => {
  const { runtime } = await parityKit();
  const Page = runtime.RecipeDetailPage as PageFn;
  const StepList = runtime.StepList as { name?: string } | undefined;
  assert.ok(StepList, "the runtime exposes StepList for prop capture");

  const owner = captureStepList(runtime, Page(parityOwnerProps()), "owner form");
  const signedOut = captureStepList(runtime, Page(parityGuestProps("signedOut")), "signed-out guest form");
  const signedIn = captureStepList(runtime, Page(parityGuestProps("signedIn")), "signed-in guest form");

  assert.equal(
    owner.props.presentation,
    "numeral",
    "owner form: the instructions take StepList's numeral presentation (#721)",
  );
  assert.deepEqual(
    { presentation: signedOut.props.presentation, steps: signedOut.props.steps },
    { presentation: owner.props.presentation, steps: owner.props.steps },
    "signed-out guest form: StepList receives the owner's presentation and steps (the #974 gap)",
  );
  assert.deepEqual(
    { presentation: signedIn.props.presentation, steps: signedIn.props.steps },
    { presentation: owner.props.presentation, steps: owner.props.steps },
    "signed-in guest form: StepList receives the owner's presentation and steps (the #974 gap)",
  );
  assert.deepEqual(
    (owner.props.steps as { number: number }[]).map((step) => step.number),
    [1, 2, 3],
    "both forms sort the shared steps by step number before they reach StepList",
  );
});

void test("parity: the rendered instructions are the numeral rows in both forms (#1013)", async () => {
  const { runtime, React, renderToHtml } = await parityKit();
  const Page = runtime.RecipeDetailPage as PageFn;
  const forms: [string, Record<string, unknown>][] = [
    ["owner form", parityOwnerProps()],
    ["signed-out guest form", parityGuestProps("signedOut")],
    ["signed-in guest form", parityGuestProps("signedIn")],
  ];
  const sequences = new Map<string, { number: string; body: string }[]>();
  for (const [form, props] of forms) {
    const text = visibleText(await renderToHtml(React.createElement(Page, props)));
    sequences.set(form, renderedStepSequence(text));
    assert.equal(
      sequences.get(form)?.length,
      3,
      `${form}: all three steps render as numeral rows`,
    );
    assert.ok(
      !text.includes("Step 1") && !text.includes("Step 2") && !text.includes("Step 3"),
      `${form}: no eyebrow step labels render — the numeral presentation replaced the step cards (#974)`,
    );
  }
  assert.deepEqual(
    sequences.get("signed-out guest form"),
    sequences.get("owner form"),
    "the signed-out guest form renders the owner's step sequence",
  );
  assert.deepEqual(
    sequences.get("signed-in guest form"),
    sequences.get("owner form"),
    "the signed-in guest form renders the owner's step sequence",
  );
});

// ---------------------------------------------------------------------------
// Ingredients parity — one view-model, the same rows and the
// same servings/scale controls in every form.
// ---------------------------------------------------------------------------

void test("parity: both forms receive the same ingredients view-model and render the same rows (#1013)", async () => {
  const { runtime, React, renderToHtml } = await parityKit();
  const Page = runtime.RecipeDetailPage as PageFn;

  const ownerTree = Page(parityOwnerProps());
  const ownerRows = captureOwnerIngredientRows(ownerTree);
  assert.deepEqual(
    ownerRows,
    [
      { label: "2 chicken breasts", isMarked: false, trailingNote: null, pressable: true },
      { label: "1 tsp smoked paprika", isMarked: false, trailingNote: "optional", pressable: true },
      { label: "200g cherry tomatoes", isMarked: true, trailingNote: null, pressable: true },
    ],
    "owner form: the ingredient rows carry the shared labels, optional note, and missing marking",
  );

  // The guest form's ingredients section is the shared
  // RecipeIngredientsPanel: capture the view-model the page
  // hands it and assert it is the owner's view-model, field for
  // field (callbacks excluded — identity, not presentation).
  const guestSection = findParityElements(Page(parityGuestProps("signedOut"))).find(
    (element) => element.props.ingredients !== undefined && !Array.isArray(element.props.ingredients),
  );
  assert.ok(guestSection, "signed-out guest form: the page renders an ingredients section");
  const guestView = guestSection.props.ingredients as Record<string, unknown>;
  assert.equal(guestView.servings, 4, "guest form: the panel receives the shared servings value");
  assert.equal(guestView.scaleValue, "1", "guest form: the panel receives the shared scale value");
  assert.deepEqual(
    guestView.ingredients,
    parityIngredientRows,
    "guest form: the panel receives the shared ingredient rows verbatim",
  );

  const forms: [string, Record<string, unknown>][] = [
    ["owner form", parityOwnerProps()],
    ["signed-out guest form", parityGuestProps("signedOut")],
    ["signed-in guest form", parityGuestProps("signedIn")],
  ];
  for (const [form, props] of forms) {
    const text = visibleText(await renderToHtml(React.createElement(Page, props)));
    const rowOrder = positionsOf(
      text,
      parityIngredientRows.map((row) => row.label),
      form,
    );
    assert.ok(
      rowOrder[0] < rowOrder[1] && rowOrder[1] < rowOrder[2],
      `${form}: the ingredient rows render in the shared order`,
    );
    for (const control of ["Servings", "Scale", "½×", "1×", "2×", "3×", "Custom"]) {
      assert.ok(text.includes(control), `${form}: renders the shared ${control} scale/servings control`);
    }
    assert.ok(text.includes("optional"), `${form}: the optional ingredient note renders`);
    assert.ok(
      text.includes("Tap an ingredient to mark it missing and see substitutions below."),
      `${form}: the missing-ingredient hint renders with the shared copy`,
    );
  }
});

// ---------------------------------------------------------------------------
// Meta parity — one MetadataBadge pill above the title in every
// form (part lists diverge by recorded divergence, above).
// ---------------------------------------------------------------------------

void test("parity: every form renders one meta pill above the title, carrying the servings value (#1013)", async () => {
  const { runtime, React, renderToHtml } = await parityKit();
  const Page = runtime.RecipeDetailPage as PageFn;

  // Prop capture on the owner form: its overview panel hands
  // MetadataBadge the composed parts.
  const ownerPanel = findParityElements(Page(parityOwnerProps())).find(
    (element) => element.props.overview !== undefined,
  );
  assert.ok(ownerPanel, "owner form: the page renders an overview panel");
  const badge = findParityElements((ownerPanel.type as PageFn)(ownerPanel.props)).find(
    (element) => Array.isArray(element.props.parts),
  );
  assert.ok(badge, "owner form: the overview renders a MetadataBadge");
  assert.deepEqual(
    badge.props.parts,
    ["Mains", "45m", "Serves 4"],
    "owner form: the meta pill composes category, total time, and the servings part",
  );

  const forms: [string, Record<string, unknown>, string][] = [
    ["owner form", parityOwnerProps(), "Mains • 45m • Serves 4"],
    ["signed-out guest form", parityGuestProps("signedOut"), "Servings 4 • Prep 15m • Cook 30m"],
    ["signed-in guest form", parityGuestProps("signedIn"), "Servings 4 • Prep 15m • Cook 30m"],
  ];
  for (const [form, props, pill] of forms) {
    const text = visibleText(await renderToHtml(React.createElement(Page, props)));
    const [pillAt, titleAt] = positionsOf(text, [pill, parityTitle], form);
    assert.ok(pillAt < titleAt, `${form}: the meta pill renders above the title (#974 composition)`);
    assert.equal(
      text.split("•").length - 1,
      2,
      `${form}: exactly one two-separator meta pill renders — no second badge treatment`,
    );
  }
});

void test("parity: every recorded divergence names its section and its reason (#1013)", () => {
  assert.ok(RECORDED_DIVERGENCES.length > 0, "the divergence register is present in the test");
  for (const entry of RECORDED_DIVERGENCES) {
    assert.ok(entry.section.length > 0, "a recorded divergence names its section");
    assert.ok(
      entry.divergence.length > 40,
      `the ${entry.section} divergence records why the difference is intentional`,
    );
  }
});
