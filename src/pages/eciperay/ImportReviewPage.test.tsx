/**
 * Tests for ImportReviewPage (#1032 tranche 9): the import
 * review step — a plain function, called directly with its
 * element tree inspected, and SSR-rendered. Fixtures follow
 * the page's stories (the parsed stroganoff preview, the
 * three-option provenance list).
 *
 * The pins: the header names the version, the preview data
 * crosses into RecipePreviewView inside the PreviewCard
 * unchanged (#684), the hero image renders only with an
 * imageUrl (carrying imageAlt as its accessible name), the
 * provenance select renders only with a non-empty host list
 * and its free-text value field only for a selected type
 * whose option requires one (#957), the error alert, and the
 * accept/edit actions — labels switching to their pending
 * forms and both disabled while busy.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { findAllByType, findBehaviorElements } from "../../../test/elementTree.js";
import { loadPageRuntime } from "../../../test/pageRuntime.js";
import { readRepoFile } from "../../../test/sourceRead.js";

function loadRuntime(): Promise<Record<string, unknown>> {
  return loadPageRuntime(async () => {
    const pageModule = (await import("../../../dist/pages/eciperay/ImportReviewPage.js")) as Record<
      string,
      unknown
    >;
    return { ImportReviewPage: pageModule.ImportReviewPage };
  });
}

type PageComponent = (props: Record<string, unknown>) => unknown;

const previewFixture = {
  title: "Creamy Mushroom Stroganoff",
  metaLabel: "Serves 4 · 35 minutes",
  ingredients: ["12 oz egg noodles", "1 lb mushrooms", "1 cup sour cream"],
};

const provenanceOptionsFixture = [
  { id: "original", label: "Original recipe" },
  { id: "family", label: "Family recipe" },
  { id: "cookbook", label: "Cookbook", requiresValue: true, valueLabel: "Cookbook name" },
];

function baseProps(extra: Record<string, unknown> = {}) {
  return {
    versionLabel: "v1",
    preview: previewFixture,
    busy: false,
    acceptPending: false,
    editsPending: false,
    onAccept: () => undefined,
    onStartEdits: () => undefined,
    ...extra,
  };
}

void test("ImportReviewPage is exported from the built pages barrel", async () => {
  const runtime = await loadRuntime();
  assert.equal(typeof runtime.ImportReviewPage, "function");
  const types = readRepoFile("dist/pages/index.d.ts");
  assert.match(types, /ImportReviewPage/);
  assert.match(types, /type ImportReviewPageProps/);
  assert.match(types, /type ImportReviewProvenanceOption/);
});

void test("the header names the version and the preview data crosses into RecipePreviewView unchanged", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.ImportReviewPage as PageComponent;
  const tree = Page(baseProps());
  const texts = findBehaviorElements(tree)
    .filter((element) => element.type === runtime.Text)
    .map((element) => element.props.children);
  assert.ok(texts.includes("Review Import"), "the form title renders");
  assert.ok(
    texts.some((text) => JSON.stringify(text).includes("v1")),
    "the intro line names the imported version",
  );
  const cards = findAllByType(tree, runtime.PreviewCard);
  assert.equal(cards.length, 1, "the preview sits in the shared PreviewCard");
  const previews = findAllByType(tree, runtime.RecipePreviewView);
  assert.equal(previews.length, 1);
  assert.deepEqual(
    previews[0]?.props,
    previewFixture,
    "the host's preview data crosses into the preview view unchanged (#684)",
  );
});

void test("the hero image renders only with an imageUrl, carrying the alt as its accessible name", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.ImportReviewPage as PageComponent;
  assert.equal(findAllByType(Page(baseProps()), runtime.Thumbnail).length, 0, "no image, no hero");
  const withImage = Page(
    baseProps({ imageUrl: "https://example.com/stroganoff.jpg", imageAlt: "Creamy Mushroom Stroganoff" }),
  );
  const thumbnails = findAllByType(withImage, runtime.Thumbnail);
  assert.equal(thumbnails.length, 1);
  assert.equal(thumbnails[0]?.props.variant, "banner");
  assert.equal(thumbnails[0]?.props.src, "https://example.com/stroganoff.jpg");
  assert.equal(thumbnails[0]?.props.accessibilityLabel, "Creamy Mushroom Stroganoff");
  const unlabeled = Page(baseProps({ imageUrl: "https://example.com/stroganoff.jpg" }));
  assert.equal(
    findAllByType(unlabeled, runtime.Thumbnail)[0]?.props.accessibilityLabel,
    undefined,
    "no alt supplied, no accessible name is invented",
  );
});

void test("provenance: no field without a host list; the value field only for a selected requiresValue type (#957)", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.ImportReviewPage as PageComponent;
  assert.equal(findAllByType(Page(baseProps()), runtime.SelectField).length, 0, "no props, no field");
  assert.equal(
    findAllByType(Page(baseProps({ provenanceOptions: [] })), runtime.SelectField).length,
    0,
    "an empty list renders no field either",
  );

  const listed = Page(baseProps({ provenanceOptions: provenanceOptionsFixture }));
  const selects = findAllByType(listed, runtime.SelectField);
  assert.equal(selects.length, 1, "the type selection renders with a host list");
  assert.equal(selects[0]?.props.label, "Provenance");
  assert.deepEqual(selects[0]?.props.options, [
    { value: "original", label: "Original recipe" },
    { value: "family", label: "Family recipe" },
    { value: "cookbook", label: "Cookbook" },
  ]);
  assert.equal(selects[0]?.props.value, undefined, "nothing selected yet");
  assert.equal(findAllByType(listed, runtime.TextField).length, 0, "no value field before a selection");

  const noValue = Page(
    baseProps({ provenanceOptions: provenanceOptionsFixture, provenanceTypeId: "family" }),
  );
  assert.equal(findAllByType(noValue, runtime.SelectField)[0]?.props.value, "family");
  assert.equal(
    findAllByType(noValue, runtime.TextField).length,
    0,
    "a type without requiresValue keeps the value field hidden",
  );

  const cookbook = Page(
    baseProps({
      provenanceOptions: provenanceOptionsFixture,
      provenanceTypeId: "cookbook",
      provenanceValue: "The Joy of Cooking",
    }),
  );
  const fields = findAllByType(cookbook, runtime.TextField);
  assert.equal(fields.length, 1, "the cookbook type reveals the value field");
  assert.equal(fields[0]?.props.label, "Cookbook name", "the field takes the option's valueLabel");
  assert.equal(fields[0]?.props.value, "The Joy of Cooking");
});

void test("provenance changes report through their callbacks, and busy disables both fields", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.ImportReviewPage as PageComponent;
  const typeChanges: string[] = [];
  const valueChanges: string[] = [];
  const tree = Page(
    baseProps({
      provenanceOptions: provenanceOptionsFixture,
      provenanceTypeId: "cookbook",
      provenanceValue: "",
      busy: true,
      onProvenanceTypeChange: (typeId: string) => {
        typeChanges.push(typeId);
      },
      onProvenanceValueChange: (value: string) => {
        valueChanges.push(value);
      },
    }),
  );
  const select = findAllByType(tree, runtime.SelectField)[0];
  assert.ok(select);
  assert.equal(select.props.disabled, true, "busy disables the type selection");
  (select.props.onValueChange as (value: string) => void)("family");
  assert.deepEqual(typeChanges, ["family"]);
  const field = findAllByType(tree, runtime.TextField)[0];
  assert.ok(field);
  assert.equal(field.props.disabled, true, "busy disables the value field");
  (field.props.onChangeText as (value: string) => void)("Salt, Fat, Acid, Heat");
  assert.deepEqual(valueChanges, ["Salt, Fat, Acid, Heat"]);
});

void test("the actions: idle labels, pending labels, busy disabling, and each press reporting its intent", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.ImportReviewPage as PageComponent;
  let accepts = 0;
  let edits = 0;
  const idle = Page(
    baseProps({
      onAccept: () => {
        accepts += 1;
      },
      onStartEdits: () => {
        edits += 1;
      },
    }),
  );
  const idleButtons = findAllByType(idle, runtime.Button);
  assert.deepEqual(
    idleButtons.map((button) => [button.props.children, button.props.variant, button.props.disabled]),
    [
      ["Looks good", "primary", false],
      ["Make edits", "secondary", false],
    ],
  );
  (idleButtons[0]?.props.onPress as () => void)();
  (idleButtons[1]?.props.onPress as () => void)();
  assert.deepEqual([accepts, edits], [1, 1], "each action reports its own intent");

  const pending = Page(baseProps({ busy: true, acceptPending: true, editsPending: true }));
  const pendingButtons = findAllByType(pending, runtime.Button);
  assert.deepEqual(
    pendingButtons.map((button) => [button.props.children, button.props.disabled]),
    [
      ["Saving…", true],
      ["Creating draft…", true],
    ],
    "pending labels replace the idle ones and busy disables both actions",
  );
});

void test("the error renders as an error alert; SSR renders the preview and idle actions", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.ImportReviewPage as PageComponent;
  const withError = Page(baseProps({ error: "That import could not be saved." }));
  const alerts = findAllByType(withError, runtime.Alert);
  assert.equal(alerts.length, 1);
  assert.equal(alerts[0]?.props.severity, "error");
  assert.equal(alerts[0]?.props.message, "That import could not be saved.");
  assert.equal(findAllByType(Page(baseProps()), runtime.Alert).length, 0, "no error, no alert");

  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const html = await renderToHtml(React.createElement(Page, baseProps()));
  for (const text of ["Review Import", "Creamy Mushroom Stroganoff", "12 oz egg noodles", "Looks good", "Make edits"]) {
    assert.ok(html.includes(text), `the review renders "${text}"`);
  }
  assert.ok(!html.includes("Provenance"), "no provenance field renders without host options");
});
