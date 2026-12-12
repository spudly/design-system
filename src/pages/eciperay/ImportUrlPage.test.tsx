/**
 * Tests for ImportUrlPage (#1032 tranche 9): the
 * import-from-URL step — a plain function, called directly
 * with its element tree inspected, and SSR-rendered. The
 * behavior cues are the page's colocated .test.steps.md.
 *
 * The pins: the controlled URL field (host value in, edits
 * out through onUrlChange, the example placeholder), the
 * submit guard shared by both paths — the Import button and
 * Enter in the field (onSubmitEditing) both refuse a blank
 * or whitespace-only URL and an in-flight import, and both
 * submit a real URL — the loading label, and the error
 * alert carrying the host's message.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { findAllByType, findBehaviorElements } from "../../../test/elementTree.js";
import { loadPageRuntime } from "../../../test/pageRuntime.js";
import { readRepoFile } from "../../../test/sourceRead.js";

function loadRuntime(): Promise<Record<string, unknown>> {
  return loadPageRuntime(async () => {
    const pageModule = (await import("../../../dist/pages/eciperay/ImportUrlPage.js")) as Record<
      string,
      unknown
    >;
    return { ImportUrlPage: pageModule.ImportUrlPage };
  });
}

type PageComponent = (props: Record<string, unknown>) => unknown;

const FILLED_URL = "https://example.com/recipes/mushroom-stroganoff";

function pageProps(extra: Record<string, unknown> = {}) {
  return {
    url: FILLED_URL,
    onUrlChange: () => undefined,
    onSubmit: () => undefined,
    ...extra,
  };
}

void test("ImportUrlPage is exported from the built pages barrel", async () => {
  const runtime = await loadRuntime();
  assert.equal(typeof runtime.ImportUrlPage, "function");
  const types = readRepoFile("dist/pages/index.d.ts");
  assert.match(types, /ImportUrlPage/);
  assert.match(types, /type ImportUrlPageProps/);
});

void test("the field is controlled: the host's URL renders in it and edits report through onUrlChange", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.ImportUrlPage as PageComponent;
  const edits: string[] = [];
  const tree = Page(
    pageProps({
      onUrlChange: (value: string) => {
        edits.push(value);
      },
    }),
  );
  const texts = findBehaviorElements(tree)
    .filter((element) => element.type === runtime.Text)
    .map((element) => element.props.children);
  assert.ok(texts.includes("Import from URL"), "the form title renders");
  const fields = findAllByType(tree, runtime.TextField);
  assert.equal(fields.length, 1);
  const field = fields[0];
  assert.ok(field);
  assert.equal(field.props.value, FILLED_URL, "the field shows the host's controlled value");
  assert.equal(field.props.placeholder, "https://example.com/recipe");
  assert.equal(field.props.returnKeyType, "go", "the field's return key is the submit key");
  (field.props.onChangeText as (value: string) => void)("https://example.com/other");
  assert.deepEqual(edits, ["https://example.com/other"], "edits report through onUrlChange");
});

void test("the Import button submits a filled URL and disables on a blank or whitespace-only one", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.ImportUrlPage as PageComponent;
  let submits = 0;
  const onSubmit = () => {
    submits += 1;
  };
  const filled = findAllByType(Page(pageProps({ onSubmit })), runtime.Button)[0];
  assert.ok(filled);
  assert.equal(filled.props.children, "Import");
  assert.equal(filled.props.accessibilityLabel, "Import");
  assert.equal(filled.props.disabled, false);
  (filled.props.onPress as () => void)();
  assert.equal(submits, 1, "pressing Import submits");

  for (const blank of ["", "   "]) {
    const button = findAllByType(Page(pageProps({ url: blank, onSubmit })), runtime.Button)[0];
    assert.equal(button?.props.disabled, true, "a blank URL keeps Import disabled");
  }
});

void test("Enter in the field submits exactly like the button — and is guarded the same way", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.ImportUrlPage as PageComponent;
  let submits = 0;
  const onSubmit = () => {
    submits += 1;
  };
  const filledField = findAllByType(Page(pageProps({ onSubmit })), runtime.TextField)[0];
  assert.ok(filledField);
  (filledField.props.onSubmitEditing as () => void)();
  assert.equal(submits, 1, "Enter submits a filled URL (the steps file's Interactive case)");

  const blankField = findAllByType(Page(pageProps({ url: "  ", onSubmit })), runtime.TextField)[0];
  (blankField?.props.onSubmitEditing as () => void)();
  assert.equal(submits, 1, "Enter on a blank field does nothing — the counter does not move");

  const busyField = findAllByType(Page(pageProps({ loading: true, onSubmit })), runtime.TextField)[0];
  (busyField?.props.onSubmitEditing as () => void)();
  assert.equal(submits, 1, "Enter never double-submits while an import is in flight");
});

void test("loading relabels the button and disables it; the error renders as an alert", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.ImportUrlPage as PageComponent;
  const busy = findAllByType(Page(pageProps({ loading: true })), runtime.Button)[0];
  assert.equal(busy?.props.children, "Importing…");
  assert.equal(busy?.props.disabled, true);

  const withError = Page(pageProps({ error: "That page did not contain a recipe." }));
  const alerts = findAllByType(withError, runtime.Alert);
  assert.equal(alerts.length, 1);
  assert.equal(alerts[0]?.props.severity, "error");
  assert.equal(alerts[0]?.props.message, "That page did not contain a recipe.");
  assert.equal(findAllByType(Page(pageProps()), runtime.Alert).length, 0, "no error, no alert");
});

void test("SSR: a filled URL renders in the field with Import live; a blank one disables it", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.ImportUrlPage as PageComponent;
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const filled = await renderToHtml(React.createElement(Page, pageProps()));
  assert.ok(filled.includes("Import from URL"));
  assert.ok(filled.includes(FILLED_URL), "the controlled URL renders as the field's value");
  assert.ok(!filled.includes('aria-disabled="true"'), "Import is live for a filled URL");
  const blank = await renderToHtml(React.createElement(Page, pageProps({ url: "" })));
  assert.ok(blank.includes('aria-disabled="true"'), "Import renders disabled for a blank URL");
});
