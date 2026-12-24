/* eslint-disable max-lines -- one test suite per module; its cases share fixtures and helpers and read as a single spec (#902 T4) */
/**
 * Contract tests for the B3a recipe-form pages (design-system
 * #124): RecipeFormPage and its three shells — EditRecipePage,
 * EditVersionPage, ManualEntryPage — the split view half of
 * Eciperay's RecipeForm + shell views (B2 audit: form view to the
 * DS; form state, parent-version diffing, AI calls, image upload,
 * and submission stay app-side).
 *
 * The contracts pinned here:
 * 1. All four pages are exported from their per-component page subpaths.
 * 2. RecipeFormPage is a controlled view: field values render
 *    from props and every change/submit intent reports out
 *    through its callback — the tag picker toggles through
 *    `onTagIdsChange`, submission through the bare `onSubmit`.
 * 3. The image section renders RecipeImageView from the
 *    `image` data prop (#130) and the two list sections render
 *    their list views from the `ingredients` / `instructions`
 *    data props (#130, tranche T4). Under `contentLocked` the
 *    lists do not render and the lock notice does.
 * 4. The version-diff wash crosses as the fields' semantic
 *    `changed` prop: a field listed in `changedFields` receives
 *    `changed` on its field element, others do not.
 * 5. Tag options cross as view-models and render as selectable
 *    Badges; no status picker remains (#735 — no status copy
 *    renders anywhere in the form).
 * 6. The scalar fields' labels are wired to their inputs: each
 *    LabeledField element carries the field's `fieldId` and the
 *    field element carries the matching `id`.
 * 7. The shells mirror the app views: EditRecipePage /
 *    ManualEntryPage render their headings around the form;
 *    EditVersionPage renders the draft heading, the import
 *    banner, and the not-editable state (error + optional back
 *    link, no form).
 *
 * Converted from source scans to runtime checks in #981: the
 * hook-free pages are called directly and their returned
 * element trees inspected, and the form and the voice-reading
 * shell are SSR-rendered. Deleted: the no-state/no-import
 * source scans (prop and import shape is enforced by the
 * TypeScript build, not a test), the field widgets' `changed`
 * variant token pins (the variant's warning-token styling is
 * the field widgets' own visual contract, not SSR-observable —
 * the page-level `changed` pass-through is pinned here
 * instead), and the story source scans (story coverage is not
 * runtime-observable). The dist `.d.ts` read below is a
 * built-artifact read, not a source read, and stays.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";
import { readRepoFile } from "../../../test/sourceRead.js";
import { findBehaviorElements, type BehaviorElement } from "../../../test/elementTree.js";

const noop = () => {
  /* noop */
};

function textOf(elements: BehaviorElement[]): string {
  return JSON.stringify(elements, (_key: string, value: unknown): unknown =>
    typeof value === "function" ? undefined : value,
  );
}

function hasType(elements: BehaviorElement[], type: unknown): boolean {
  return elements.some((element) => element.type === type);
}

function hasChild(elements: BehaviorElement[], text: string): boolean {
  return elements.some((element) => element.props.children === text);
}

function pressable(elements: BehaviorElement[], label: string): BehaviorElement | undefined {
  return elements.find(
    (element) => element.props.children === label && typeof element.props.onPress === "function",
  );
}

let runtimePromise: Promise<Record<string, unknown>> | undefined;
function loadRuntime(): Promise<Record<string, unknown>> {
  runtimePromise ??= (async () => {
    const { makeRenderToHtml } = await import("../../../test/wholePageFlow.js");
    const reactModule = (await import("react")) as { default: unknown };
    const React = reactModule.default as { createElement: (...args: unknown[]) => unknown };
    const serverModule = (await import("react-dom/server")) as Record<string, unknown>;
    const { TamaguiProvider } = (await import("tamagui")) as Record<string, unknown>;
    const dist: Record<string, unknown> = await loadInternalDist();
    const runtime: Record<string, unknown> = {
      React,
      renderToString: serverModule.renderToString,
      TamaguiProvider,
      ...dist,
    };
    for (const name of ["RecipeFormPage", "EditRecipePage", "EditVersionPage", "ManualEntryPage"]) {
      const mod = (await import(`../../../dist/pages/eciperay/${name}.js`)) as PageModule;
      runtime[name] = mod[name];
    }
    runtime.renderToHtml = makeRenderToHtml(() => Promise.resolve(runtime));
    return runtime;
  })();
  return runtimePromise;
}

type PageFn = (props: Record<string, unknown>) => unknown;
type PageModule = Record<string, unknown>;

function formProps(extra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    title: "Tuscan Chicken",
    onTitleChange: noop,
    description: "Creamy garlic chicken.",
    onDescriptionChange: noop,
    servings: "4",
    onServingsChange: noop,
    prepTimeMin: "15",
    onPrepTimeMinChange: noop,
    cookTimeMin: "30",
    onCookTimeMinChange: noop,
    sourceUrl: "https://example.com/tuscan",
    onSourceUrlChange: noop,
    tagOptions: [
      { value: "weeknight", label: "Weeknight" },
      { value: "spicy", label: "Spicy" },
    ],
    tagIds: ["weeknight"],
    onTagIdsChange: noop,
    submitLabel: "Save Changes",
    onSubmit: noop,
    ...extra,
  };
}

const ingredientData = {
  rows: [{ key: "chicken", quantity: "1 1/2", unit: "lb", name: "Chicken breasts" }],
};
const instructionData = {
  rows: [{ key: "sear", body: "Season the chicken and sear until golden." }],
};
const tipsData = {
  rows: [{ key: "rest", text: "Let the chicken rest before slicing." }],
};
const listData = { ingredients: ingredientData, instructions: instructionData, tips: tipsData };

void test("all four B3a pages are exported from their built per-component page modules", async () => {
  const runtime = await loadRuntime();
  for (const name of ["RecipeFormPage", "EditRecipePage", "EditVersionPage", "ManualEntryPage"]) {
    assert.equal(typeof runtime[name], "function", `${name} must be exported from its module`);
    const types = readRepoFile(`dist/pages/eciperay/${name}.d.ts`);
    assert.match(types, new RegExp(name), `${name} must appear on its module's type surface`);
  }
});

void test("the form renders its controlled values, labels, tag Badges, and submit label", async () => {
  const runtime = await loadRuntime();
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const html = await renderToHtml(React.createElement(runtime.RecipeFormPage, formProps()));
  for (const copy of [
    "Title",
    "Tuscan Chicken",
    "Description",
    "Servings",
    "Prep (min)",
    "Cook (min)",
    "Source URL",
    "Tags",
    "Weeknight",
    "Spicy",
    "Save Changes",
    'id="recipe-title"',
    'id="recipe-description"',
    'id="recipe-servings"',
    'id="recipe-prep-time"',
    'id="recipe-cook-time"',
    'id="recipe-source-url"',
  ]) {
    assert.ok(html.includes(copy), `the form renders ${copy}`);
  }
  assert.ok(!html.includes("Status"), "no status picker remains in the form (#735)");
  const Form = runtime.RecipeFormPage as PageFn;
  const elements = findBehaviorElements(Form(formProps()));
  const wired: [string, string][] = [
    ["Title", "recipe-title"],
    ["Description", "recipe-description"],
    ["Servings", "recipe-servings"],
    ["Prep (min)", "recipe-prep-time"],
    ["Cook (min)", "recipe-cook-time"],
    ["Source URL", "recipe-source-url"],
  ];
  for (const [label, id] of wired) {
    const labeled = elements.find(
      (element) => element.props.label === label && element.props.fieldId === id,
    );
    assert.ok(labeled, `${label}'s LabeledField carries fieldId="${id}"`);
    assert.ok(
      findBehaviorElements(labeled.props.children).some((element) => element.props.id === id),
      `${label}'s field carries the matching id="${id}"`,
    );
  }
});

void test("pressing a tag Badge toggles it through onTagIdsChange; submit reports through onSubmit", async () => {
  const runtime = await loadRuntime();
  const Form = runtime.RecipeFormPage as PageFn;
  const tagChanges: string[][] = [];
  let submits = 0;
  const elements = findBehaviorElements(
    Form(
      formProps({
        onTagIdsChange: (ids: string[]) => tagChanges.push(ids),
        onSubmit: () => (submits += 1),
      }),
    ),
  );
  for (const [label, selected] of [
    ["Spicy", false],
    ["Weeknight", true],
  ] as const) {
    const badge = pressable(elements, label);
    assert.ok(badge, `${label} renders as a pressable Badge`);
    assert.equal(
      badge.props.selected,
      selected,
      selected ? "a chosen tag renders selected" : "an unchosen tag renders unselected",
    );
    (badge.props.onPress as () => void)();
  }
  assert.deepEqual(
    tagChanges,
    [["weeknight", "spicy"], []],
    "pressing adds an unchosen tag and removes a chosen one through the same callback",
  );
  const submit = pressable(elements, "Save Changes");
  assert.ok(submit, "the submit button renders with the host's label");
  (submit.props.onPress as () => void)();
  assert.equal(submits, 1, "pressing submit reports the bare onSubmit intent");
});

void test("the image and list sections render from their data props; the lock replaces the lists", async () => {
  const runtime = await loadRuntime();
  const Form = runtime.RecipeFormPage as PageFn;
  const withData = findBehaviorElements(
    Form(formProps({ image: { imagePreviewUri: "https://example.com/tuscan.jpg" }, ...listData })),
  );
  const imageView = withData.find((element) => element.type === runtime.RecipeImageView);
  assert.ok(imageView, "the image view renders from the image data prop");
  assert.equal(
    imageView.props.imagePreviewUri,
    "https://example.com/tuscan.jpg",
    "the image data crosses unchanged",
  );
  assert.ok(
    "headerAction" in imageView.props,
    "the page supplies the image view's header action itself (the revert affordance)",
  );
  const locked = findBehaviorElements(Form(formProps({ contentLocked: true, ...listData })));
  const IngredientList = runtime.RecipeIngredientListView;
  const InstructionList = runtime.RecipeInstructionListView;
  const TipsEditor = runtime.RecipeTipsEditorView;
  const listCases: [BehaviorElement[], unknown, boolean, string][] = [
    [withData, IngredientList, true, "the ingredient list renders from its data prop"],
    [withData, InstructionList, true, "the instruction list renders from its data prop"],
    [withData, TipsEditor, true, "the tips editor renders from its data prop (#1056)"],
    [locked, IngredientList, false, "the ingredient list does not render under the lock"],
    [locked, InstructionList, false, "the instruction list does not render under the lock"],
    [locked, TipsEditor, false, "the tips editor does not render under the lock (#1056)"],
  ];
  for (const [elements, type, expected, message] of listCases) {
    assert.equal(hasType(elements, type), expected, message);
  }
  assert.ok(
    textOf(locked).includes("Ingredients and instructions are locked on the active version"),
    "the lock notice renders in the lists' place",
  );
});

void test("the pending-image dialog renders from its data prop and only while a selection is pending (#1056)", async () => {
  const runtime = await loadRuntime();
  const Form = runtime.RecipeFormPage as PageFn;
  const PendingImage = runtime.RecipePendingImageView;
  const pending = findBehaviorElements(
    Form(
      formProps({
        pendingImage: {
          imageUri: "https://example.com/picked.jpg",
          onUse: () => {},
          onDiscard: () => {},
        },
      }),
    ),
  );
  const pendingView = pending.find((element) => element.type === PendingImage);
  assert.ok(pendingView, "the pending-image view renders from the pendingImage data prop");
  assert.equal(
    pendingView.props.imageUri,
    "https://example.com/picked.jpg",
    "the pending asset's URI crosses unchanged",
  );
  const plain = findBehaviorElements(Form(formProps()));
  assert.equal(
    hasType(plain, PendingImage),
    false,
    "no pending-image dialog renders without a pending selection",
  );
});

void test("the image-crop dialog renders from its data prop and only while the crop flow is open (#1056)", async () => {
  const runtime = await loadRuntime();
  const Form = runtime.RecipeFormPage as PageFn;
  const CropView = runtime.RecipeImageCropView;
  const cropping = findBehaviorElements(
    Form(
      formProps({
        imageCrop: {
          imageUri: "https://example.com/picked.jpg",
          imageWidth: 1200,
          imageHeight: 800,
          cropRect: { x: 240, y: 160, width: 720, height: 480 },
          onApply: () => {},
          onCancel: () => {},
        },
      }),
    ),
  );
  const cropView = cropping.find((element) => element.type === CropView);
  assert.ok(cropView, "the crop view renders from the imageCrop data prop");
  assert.deepEqual(
    cropView.props.cropRect,
    { x: 240, y: 160, width: 720, height: 480 },
    "the crop rectangle crosses unchanged, in image pixels",
  );
  const plain = findBehaviorElements(Form(formProps()));
  assert.equal(hasType(plain, CropView), false, "no crop dialog renders while no crop is open");
});

void test("the ingredient-links section renders from its data prop while the content is editable (#1056)", async () => {
  const runtime = await loadRuntime();
  const Form = runtime.RecipeFormPage as PageFn;
  const LinksView = runtime.RecipeIngredientLinksView;
  const steps = [
    { key: "step-1", linkedIngredientNames: ["Chicken thighs"] },
    { key: "step-2", linkedIngredientNames: [] },
  ];
  const editing = findBehaviorElements(
    Form(
      formProps({
        ingredientLinks: { steps, canLink: true, onLinkIngredients: () => {} },
      }),
    ),
  );
  const section = editing.find((element) => element.type === LinksView);
  assert.ok(section, "the links section renders from the ingredientLinks data prop");
  assert.deepEqual(section.props.steps, steps, "the step summaries cross unchanged");
  const locked = findBehaviorElements(
    Form(
      formProps({
        contentLocked: true,
        ingredientLinks: { steps, canLink: true, onLinkIngredients: () => {} },
      }),
    ),
  );
  assert.equal(
    hasType(locked, LinksView),
    false,
    "the links section does not render while the content is locked",
  );
  const plain = findBehaviorElements(Form(formProps()));
  assert.equal(hasType(plain, LinksView), false, "no links section renders without the data prop");
});

void test("the linking walk-through renders from its data prop and only while open (#1056)", async () => {
  const runtime = await loadRuntime();
  const Form = runtime.RecipeFormPage as PageFn;
  const LinkingView = runtime.RecipeIngredientLinkingView;
  const walking = findBehaviorElements(
    Form(
      formProps({
        ingredientLinking: {
          stepIndex: 0,
          stepCount: 3,
          stepBody: "Season the chicken.",
          ingredients: [{ id: "ing-1", name: "Chicken thighs", checked: true }],
          onDone: () => {},
        },
      }),
    ),
  );
  const walkthrough = walking.find((element) => element.type === LinkingView);
  assert.ok(walkthrough, "the walk-through renders from the ingredientLinking data prop");
  assert.equal(walkthrough.props.stepIndex, 0, "the walk position crosses unchanged");
  const plain = findBehaviorElements(Form(formProps()));
  assert.equal(hasType(plain, LinkingView), false, "no walk-through renders while it is closed");
});

void test("the diff wash crosses as the fields' semantic `changed` prop", async () => {
  const runtime = await loadRuntime();
  const Form = runtime.RecipeFormPage as PageFn;
  const changed = findBehaviorElements(Form(formProps({ changedFields: ["title"] })));
  const cases: [string, boolean, string][] = [
    ["recipe-title", true, "a field in changedFields receives `changed`"],
    ["recipe-description", false, "a field outside changedFields receives no wash"],
  ];
  for (const [id, expected, message] of cases) {
    const field = changed.find((element) => element.props.id === id);
    assert.ok(field, `the field with id="${id}" renders`);
    assert.equal(field.props.changed, expected, message);
  }
  const plain = findBehaviorElements(Form(formProps()));
  assert.equal(
    plain.find((element) => element.props.id === "recipe-title")?.props.changed,
    false,
    "no field is washed without changedFields",
  );
});

void test("the shells mirror the app views' chrome, including the not-editable state", async () => {
  const runtime = await loadRuntime();
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const formBody = React.createElement("span", null, "form body");

  const EditRecipe = runtime.EditRecipePage as PageFn;
  const editElements = findBehaviorElements(EditRecipe({ children: formBody }));
  assert.ok(hasChild(editElements, "Edit Recipe"), "EditRecipePage renders its heading");
  assert.ok(hasChild(editElements, "form body"), "EditRecipePage renders its children");

  const manualHtml = await renderToHtml(
    React.createElement(runtime.ManualEntryPage, null, formBody),
  );
  assert.ok(
    manualHtml.includes("Manual Entry"),
    "ManualEntryPage's heading reads voice.manualEntryPage.heading (#539)",
  );
  assert.ok(manualHtml.includes("form body"), "ManualEntryPage renders its children (the form)");

  const EditVersion = runtime.EditVersionPage as PageFn;
  const versionElements = findBehaviorElements(
    EditVersion({
      versionNumber: 3,
      showImportBanner: true,
      parentVersionNumber: 2,
      children: formBody,
    }),
  );
  const versionText = textOf(versionElements);
  assert.ok(versionText.includes("Edit Draft (v3)"), "the draft heading carries the version");
  assert.ok(versionText.includes("based on imported v2"), "the import banner names the parent");
  assert.ok(versionText.includes("form body"), "the editable shell renders its children");

  const elements = findBehaviorElements(
    EditVersion({
      versionNumber: 3,
      notEditable: true,
      backHref: "/recipes/1",
      children: formBody,
    }),
  );
  const text = textOf(elements);
  assert.ok(text.includes("This version can no longer be edited."), "the not-editable error");
  assert.ok(!text.includes("form body"), "the locked version's form never mounts");
  const backLink = elements.find((element) => element.props.href === "/recipes/1");
  assert.ok(backLink, "the back link carries the host's href (#248)");
  assert.equal(backLink.props.children, "Back to recipe");
  const noBack = findBehaviorElements(EditVersion({ versionNumber: 3, notEditable: true }));
  assert.ok(!hasChild(noBack, "Back to recipe"), "the back link renders only with a backHref");
});
