/**
 * Tests for ImportImagePage (#1032 tranche 9): the
 * import-from-image step — a plain function, called directly
 * with its element tree inspected, and SSR-rendered.
 *
 * The pins: the title and the two pick actions in order
 * (camera primary, library secondary, each reporting only
 * its own intent and tolerating an omitted handler), the
 * loading state (both actions disabled and the one-line
 * skeleton shown, #996), the error alert carrying the host's
 * message, and the duplicate-override action rendering only
 * when the host offers onImportAnyway (#438).
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { findAllByType, findBehaviorElements } from "../../../test/elementTree.js";
import { loadPageRuntime } from "../../../test/pageRuntime.js";
import { readRepoFile } from "../../../test/sourceRead.js";

function loadRuntime(): Promise<Record<string, unknown>> {
  return loadPageRuntime(async () => {
    const pageModule = (await import("../../../dist/pages/eciperay/ImportImagePage.js")) as Record<
      string,
      unknown
    >;
    return { ImportImagePage: pageModule.ImportImagePage };
  });
}

type PageComponent = (props: Record<string, unknown>) => unknown;

void test("ImportImagePage is exported from the built pages barrel", async () => {
  const runtime = await loadRuntime();
  assert.equal(typeof runtime.ImportImagePage, "function");
  const types = readRepoFile("dist/pages/index.d.ts");
  assert.match(types, /ImportImagePage/);
  assert.match(types, /type ImportImagePageProps/);
});

void test("the title and the two pick actions render in order, each reporting only its own intent", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.ImportImagePage as PageComponent;
  const picks: string[] = [];
  const tree = Page({
    onPickCamera: () => {
      picks.push("camera");
    },
    onPickLibrary: () => {
      picks.push("library");
    },
  });
  const texts = findBehaviorElements(tree)
    .filter((element) => element.type === runtime.Text)
    .map((element) => element.props.children);
  assert.ok(texts.includes("Import from Image"), "the form title renders");
  const buttons = findAllByType(tree, runtime.Button);
  assert.deepEqual(
    buttons.map((button) => [button.props.children, button.props.variant, button.props.disabled]),
    [
      ["Take Photo", "primary", false],
      ["Choose from Library", "secondary", false],
    ],
    "camera is the primary action, library the secondary, both live when idle",
  );
  assert.equal(buttons[0]?.props.accessibilityLabel, "Take Photo");
  (buttons[0]?.props.onPress as () => void)();
  (buttons[1]?.props.onPress as () => void)();
  assert.deepEqual(picks, ["camera", "library"], "each action reports its own picker intent");
});

void test("an omitted picker handler still renders its action, and pressing it is inert", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.ImportImagePage as PageComponent;
  const tree = Page({});
  const buttons = findAllByType(tree, runtime.Button);
  assert.equal(buttons.length, 2, "both actions render without handlers");
  for (const button of buttons) {
    (button.props.onPress as () => void)();
  }
  // Reaching here is the assertion: the optional-call wiring
  // tolerates absent handlers.
});

void test("loading disables both pick actions and shows the one-line skeleton instead of any status text", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.ImportImagePage as PageComponent;
  const tree = Page({ loading: true, onPickCamera: () => undefined, onPickLibrary: () => undefined });
  const buttons = findAllByType(tree, runtime.Button);
  assert.deepEqual(
    buttons.map((button) => button.props.disabled),
    [true, true],
    "both actions disable while the import runs",
  );
  const skeletons = findAllByType(tree, runtime.TextSkeleton);
  assert.equal(skeletons.length, 1, "the loading skeleton renders (#996)");
  assert.equal(skeletons[0]?.props.lines, 1);
  assert.equal(skeletons[0]?.props.size, "sm");
});

void test("the error renders as an error alert carrying the host's message; no error, no alert", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.ImportImagePage as PageComponent;
  const withError = Page({ error: "That photo could not be read." });
  const alerts = findAllByType(withError, runtime.Alert);
  assert.equal(alerts.length, 1);
  assert.equal(alerts[0]?.props.severity, "error");
  assert.equal(alerts[0]?.props.message, "That photo could not be read.");
  for (const props of [{}, { error: null }]) {
    assert.equal(findAllByType(Page(props), runtime.Alert).length, 0, "no alert without an error");
  }
});

void test("the Import anyway override renders only when the host offers it, and reports its intent", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.ImportImagePage as PageComponent;
  assert.equal(findAllByType(Page({}), runtime.Button).length, 2, "no override action by default");
  let overrides = 0;
  const tree = Page({
    onImportAnyway: () => {
      overrides += 1;
    },
  });
  const buttons = findAllByType(tree, runtime.Button);
  assert.equal(buttons.length, 3, "the override action joins the page's own stack (#438)");
  const override = buttons[2];
  assert.ok(override);
  assert.equal(override.props.children, "Import anyway");
  assert.equal(override.props.variant, "primary");
  (override.props.onPress as () => void)();
  assert.equal(overrides, 1);
});

void test("SSR: the idle page renders its title and both actions; loading marks them disabled", async () => {
  const runtime = await loadRuntime();
  const Page = runtime.ImportImagePage as PageComponent;
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const idle = await renderToHtml(
    React.createElement(Page, { onPickCamera: () => undefined, onPickLibrary: () => undefined }),
  );
  assert.ok(idle.includes("Import from Image"));
  assert.ok(idle.includes("Take Photo"));
  assert.ok(idle.includes("Choose from Library"));
  assert.ok(!idle.includes('aria-disabled="true"'), "idle actions are live");
  const busy = await renderToHtml(React.createElement(Page, { loading: true }));
  assert.ok(busy.includes('aria-disabled="true"'), "loading actions render disabled");
});
