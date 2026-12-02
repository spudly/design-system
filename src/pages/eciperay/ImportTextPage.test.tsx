/**
 * Contract test for ImportTextPage's pre-loadable text seed
 * (spudly/design-system#956, for eciperay #749 share-target
 * routing).
 *
 * The page's textarea state is the B3 batch's one documented
 * local-state exception (pinned in test/b3cPages.test.ts): the
 * text stays local and crosses only at submit through
 * `onSubmit(text)`. #956 adds the seed the share-target flow
 * needs — an optional `initialText` prop the host uses to land
 * the user in the text-import flow with shared text already in
 * the field. The seed is a starting value, not a controlled
 * value: it fills the field at mount, the user can edit it, and
 * the submit contract is unchanged.
 *
 * The SSR tests below are rendered-output assertions: they
 * render the built page and pin what the user actually gets —
 * the pre-loaded text sitting in the paste field with the
 * Import button live, and the unchanged blank-field behavior
 * (button disabled) when no seed — or only whitespace — is
 * supplied.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReactNode } from "react";

import { loadInternalDist } from "../../../test/internalDist.js";
import { makeRenderToHtml } from "../../../test/wholePageFlow.js";

// Runtime imports are lazy (inside the loader) so the file's
// tests still run and report when the build output is missing
// or broken, instead of failing at import time.
type Runtime = Record<string, unknown> & {
  ImportTextPage: import("react").ComponentType<Record<string, unknown>>;
};

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const reactModule = (await import("react")) as { default: unknown };
    const React: unknown = reactModule.default;
    const { renderToString } = (await import("react-dom/server")) as {
      renderToString: (node: ReactNode) => string;
    };
    // eslint-disable-next-line design-system/no-page-styling -- test harness imports TamaguiProvider directly to render the page under test; tests ship no page code
    const { TamaguiProvider } = (await import("tamagui")) as Record<string, unknown>;
    const dist: Record<string, unknown> = await loadInternalDist();
    // The pages barrel is not Node-importable (some pages import
    // react-native), so the page under test loads from its own
    // module.
    const pageModule = (await import(
      "../../../dist/pages/eciperay/ImportTextPage.js"
    )) as Record<string, unknown>;
    return {
      React,
      renderToString,
      TamaguiProvider,
      createTamaguiConfig: dist.createTamaguiConfig,
      baseTheme: dist.baseTheme,
      ImportTextPage: pageModule.ImportTextPage,
    } as Runtime;
  })();
  return runtimePromise;
}

const renderToHtml = makeRenderToHtml(loadRuntime);
const noop = () => null;

const SHARED_TEXT =
  "Grandma's Tomato Soup\n\n2 cans crushed tomatoes\n1 yellow onion, diced\n\nSimmer 30 minutes.";

void test("SSR: initialText pre-loads the paste field and leaves Import live (#956)", async () => {
  const { ImportTextPage } = await loadRuntime();
  const html = await renderToHtml(
    <ImportTextPage initialText={SHARED_TEXT} onSubmit={noop} />,
  );
  assert.ok(
    html.includes("Tomato Soup"),
    "the pre-loaded text renders in the paste field",
  );
  assert.ok(
    html.includes("Simmer 30 minutes."),
    "the whole pre-loaded text renders, not a truncated preview",
  );
  assert.ok(
    !html.includes('aria-disabled="true"'),
    "non-blank pre-loaded text leaves the Import button enabled",
  );
});

void test("SSR: no initialText keeps the blank field and disabled Import", async () => {
  const { ImportTextPage } = await loadRuntime();
  const html = await renderToHtml(<ImportTextPage onSubmit={noop} />);
  assert.ok(
    !html.includes("Tomato Soup"),
    "no seed text renders when initialText is omitted",
  );
  assert.ok(
    html.includes('aria-disabled="true"'),
    "the Import button stays disabled on blank text",
  );
});

void test("SSR: whitespace-only initialText still disables Import (the trimmed check)", async () => {
  const { ImportTextPage } = await loadRuntime();
  const html = await renderToHtml(
    <ImportTextPage initialText={"  \n  "} onSubmit={noop} />,
  );
  assert.ok(
    html.includes('aria-disabled="true"'),
    "a whitespace-only seed does not enable Import — the seed changes nothing about the submit guard",
  );
});
