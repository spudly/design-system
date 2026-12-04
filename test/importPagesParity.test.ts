/**
 * Contract tests for the import/AI page parity fixes
 * (spudly/design-system#254, surfaced by the B7 C4 adoption):
 *
 * 1. ImportReviewPage's hero image carries an accessible name:
 *    the optional `imageAlt` prop (hosts pass the recipe title)
 *    is passed as Thumbnail's `accessibilityLabel` in its
 *    `banner` presentation — Thumbnail routes a supplied name
 *    through the accessibility translator (an accessibility
 *    element named on both platforms) and renders an unnamed
 *    image decorative; that mechanism is pinned in
 *    Thumbnail.test.ts.
 * 2. ImportTextPage's paste field carries the accessible name
 *    "Recipe text" (the retired web editor's name), not just a
 *    placeholder.
 * 3. ImportUrlPage submits on Enter: the URL field's
 *    submit-editing event fires `onSubmit` under the same guard
 *    as the Import button (non-blank URL, not loading).
 *
 * Converted from source scans to runtime checks in #981: the
 * pages are called against the built output and the element
 * trees they return are inspected — the field's
 * `onSubmitEditing` handler is invoked directly and its guard
 * observed through the submit spy, the Import button's
 * disabled state is read from its element props, Thumbnail's
 * element carries (or omits) the accessible name, and the
 * Make-edits button's press handler and disabled state are
 * read from its element. ImportTextPage owns local state, so
 * its field's accessible name is pinned on its SSR output.
 *
 * Deleted in the conversion (not runtime-observable):
 * - The `imageAlt` prop declaration and destructure pins as
 *   source text: the same declaration is asserted on the
 *   built page's `.d.ts` surface (a built-artifact read), and
 *   its effect is asserted on the Thumbnail element above.
 * - The "no raw Image import" pin: import shape is enforced
 *   by the TypeScript build and lint, and the observable
 *   half — the hero renders through Thumbnail — is asserted
 *   on the element tree.
 *
 * Runtime assertions run against the built output: `npm run
 * build` first (the `test` script does both).
 */
import "./registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { loadInternalDist } from "./internalDist.js";
import { renderSsr } from "./ssrRuntime.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

type TestElement = { type: unknown; props: Record<string, unknown> };
type PageFn = (props: Record<string, unknown>) => TestElement;

let runtimePromise: Promise<Record<string, unknown>> | undefined;
function loadRuntime(): Promise<Record<string, unknown>> {
  runtimePromise ??= (async () => {
    const dist: Record<string, unknown> = await loadInternalDist();
    const importUrl = (await import("../dist/pages/eciperay/ImportUrlPage.js")) as Record<
      string,
      unknown
    >;
    const importReview = (await import("../dist/pages/eciperay/ImportReviewPage.js")) as Record<
      string,
      unknown
    >;
    const importText = (await import("../dist/pages/eciperay/ImportTextPage.js")) as Record<
      string,
      unknown
    >;
    return {
      ...dist,
      ImportUrlPage: importUrl.ImportUrlPage,
      ImportReviewPage: importReview.ImportReviewPage,
      ImportTextPage: importText.ImportTextPage,
    };
  })();
  return runtimePromise;
}

function findAllByType(node: unknown, type: unknown, out: TestElement[] = []): TestElement[] {
  if (node === null || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    for (const child of node) findAllByType(child, type, out);
    return out;
  }
  const element = node as TestElement;
  if ("type" in element && "props" in element) {
    if (element.type === type) out.push(element);
    findAllByType(element.props.children, type, out);
  }
  return out;
}

function textOf(node: unknown): string {
  if (typeof node === "string") return node;
  if (Array.isArray(node)) return node.map((child) => textOf(child)).join("");
  if (node !== null && typeof node === "object") {
    return textOf((node as TestElement).props.children);
  }
  return "";
}

const noop = () => {
  /* noop */
};

void test("ImportReviewPage's Make edits stays a callback — the #248 mutation exemption", async () => {
  const runtime = await loadRuntime();
  const ImportReviewPage = runtime.ImportReviewPage as PageFn;
  const Button = runtime.Button;
  let edits = 0;
  const onStartEdits = () => {
    edits += 1;
  };
  const tree = ImportReviewPage({
    versionLabel: "v1",
    preview: { title: "Soup" },
    busy: false,
    acceptPending: false,
    editsPending: false,
    onAccept: noop,
    onStartEdits,
  });
  const buttons = findAllByType(tree, Button);
  const makeEdits = buttons.find((button) => textOf(button) === "Make edits");
  assert.ok(makeEdits, "Make edits renders as a button, not a link");
  assert.equal(
    makeEdits.props.onPress,
    onStartEdits,
    "Make edits reports through the press callback (the #248 mutation exemption)",
  );
  assert.equal(
    makeEdits.props.href,
    undefined,
    "no edits href exists — the exemption is by design",
  );
  assert.equal(makeEdits.props.disabled, false, "Make edits is live while not busy");
  makeEdits.props.onPress();
  assert.equal(edits, 1, "pressing Make edits fires the callback");

  const busyTree = ImportReviewPage({
    versionLabel: "v1",
    preview: { title: "Soup" },
    busy: true,
    acceptPending: false,
    editsPending: true,
    onAccept: noop,
    onStartEdits,
  });
  const pending = findAllByType(busyTree, Button).find(
    (button) => textOf(button) === "Creating draft…",
  );
  assert.ok(pending, "the pending state replaces the label while a draft is being created");
  assert.equal(pending.props.disabled, true, "Make edits disables while busy");

  const types = readFileSync(
    join(root, "dist", "pages", "eciperay", "ImportReviewPage.d.ts"),
    "utf8",
  );
  assert.match(types, /onStartEdits: \(\) => void/, "Make edits stays a callback prop");
  assert.doesNotMatch(types, /startEditsHref|makeEditsHref|editsHref/, "no edits href may exist");
});

void test("ImportReviewPage applies imageAlt as the hero image's accessible name", async () => {
  const runtime = await loadRuntime();
  const ImportReviewPage = runtime.ImportReviewPage as PageFn;
  const Thumbnail = runtime.Thumbnail;
  const base = {
    versionLabel: "v1",
    preview: { title: "Soup" },
    busy: false,
    acceptPending: false,
    editsPending: false,
    onAccept: noop,
    onStartEdits: noop,
  };
  const named = ImportReviewPage({ ...base, imageUrl: "soup.jpg", imageAlt: "Tomato soup" });
  const heroes = findAllByType(named, Thumbnail);
  assert.equal(heroes.length, 1, "the hero renders through Thumbnail");
  assert.equal(heroes[0].props.variant, "banner", "the hero takes the banner presentation");
  assert.equal(heroes[0].props.src, "soup.jpg", "the hero carries the image URL");
  assert.equal(
    heroes[0].props.accessibilityLabel,
    "Tomato soup",
    "imageAlt crosses as Thumbnail's accessibilityLabel when supplied",
  );
  const unnamed = ImportReviewPage({ ...base, imageUrl: "soup.jpg" });
  const unnamedHeroes = findAllByType(unnamed, Thumbnail);
  assert.equal(unnamedHeroes.length, 1, "the hero still renders through Thumbnail");
  assert.equal(
    unnamedHeroes[0].props.accessibilityLabel,
    undefined,
    "no accessible name crosses when the host supplied none (the image stays decorative)",
  );
  const noImage = ImportReviewPage({ ...base });
  assert.equal(findAllByType(noImage, Thumbnail).length, 0, "no hero renders without an image URL");

  const types = readFileSync(
    join(root, "dist", "pages", "eciperay", "ImportReviewPage.d.ts"),
    "utf8",
  );
  assert.match(types, /imageAlt\?: string/, "the props type carries optional imageAlt");
});

void test("ImportTextPage names its paste field 'Recipe text'", async () => {
  const runtime = await loadRuntime();
  const { createElement } = await import("react");
  const ImportTextPage = runtime.ImportTextPage as import("react").ComponentType<
    Record<string, unknown>
  >;
  const html = await renderSsr(createElement(ImportTextPage, { onSubmit: noop }), {
    voice: true,
    stripStyle: true,
  });
  assert.ok(
    html.includes('aria-label="Recipe text"'),
    "the paste field carries the accessible name 'Recipe text'",
  );
});

void test("ImportUrlPage wires the URL field's submit-editing to a guarded submit", async () => {
  const runtime = await loadRuntime();
  const ImportUrlPage = runtime.ImportUrlPage as PageFn;
  const TextField = runtime.TextField;
  const Button = runtime.Button;

  let submits = 0;
  const onSubmit = () => {
    submits += 1;
  };
  const tree = ImportUrlPage({ url: "https://example.com/recipe", onUrlChange: noop, onSubmit });
  const fields = findAllByType(tree, TextField);
  assert.equal(fields.length, 1, "the page renders its URL field");
  const submitEditing = fields[0].props.onSubmitEditing as (() => void) | undefined;
  assert.equal(typeof submitEditing, "function", "the field wires a submit-editing handler");
  submitEditing();
  assert.equal(submits, 1, "submit-editing fires onSubmit for a non-blank URL while not loading");
  const importButton = findAllByType(tree, Button)[0];
  assert.equal(importButton.props.disabled, false, "the Import button shares the guard (live)");
  assert.equal(importButton.props.onPress, onSubmit, "the Import button fires the same intent");

  const blank = ImportUrlPage({ url: "   ", onUrlChange: noop, onSubmit });
  (findAllByType(blank, TextField)[0].props.onSubmitEditing as () => void)();
  assert.equal(submits, 1, "submit-editing is held for a blank URL");
  assert.equal(
    findAllByType(blank, Button)[0].props.disabled,
    true,
    "the Import button disables for a blank URL — the same guard",
  );

  const loading = ImportUrlPage({
    url: "https://example.com/recipe",
    onUrlChange: noop,
    onSubmit,
    loading: true,
  });
  (findAllByType(loading, TextField)[0].props.onSubmitEditing as () => void)();
  assert.equal(submits, 1, "submit-editing is held while loading");
  assert.equal(
    findAllByType(loading, Button)[0].props.disabled,
    true,
    "the Import button disables while loading — the same guard",
  );
});
