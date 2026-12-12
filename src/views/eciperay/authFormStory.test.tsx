/**
 * Tests for the auth story scaffolding (#1032 tranche 9):
 * useAuthFormDemo (the shared submit/loading/readout core
 * for the auth form stories), SubmissionsReadout, and
 * AuthFormStoryStack. The hook is driven through a probe
 * component rendered with react-dom/server (the
 * useCatalogPagination pattern): SSR captures the initial
 * state only — useState updates never re-render under the
 * server renderer — so the submit wiring itself (count up,
 * loading on) is pinned in source, and the readout/stack
 * rendering is pinned by SSR.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";
import { loadSsrCore } from "../../../test/ssrRuntime.js";
import {
  createDistModuleLoader,
  renderToHtml,
  type WidgetComponent as TestComponent,
} from "../../../test/contentFormWidgetsSsr.js";

type Demo = { loading: boolean; submissions: number; onSubmit: () => void };

const loadHelpers = createDistModuleLoader("views/eciperay/authFormStory", (mod) => ({
  useAuthFormDemo: mod.useAuthFormDemo as (initialLoading?: boolean) => Demo,
  SubmissionsReadout: mod.SubmissionsReadout as TestComponent,
  AuthFormStoryStack: mod.AuthFormStoryStack as TestComponent,
}));

const code = readCode("src/views/eciperay/authFormStory.tsx");

void test("the story helpers load from their built module", async () => {
  const helpers = await loadHelpers();
  assert.equal(typeof helpers.useAuthFormDemo, "function", "the demo hook is exported");
  assert.equal(typeof helpers.SubmissionsReadout, "function", "the readout is exported");
  assert.equal(typeof helpers.AuthFormStoryStack, "function", "the story stack is exported");
});

void test("a submit counts up and turns loading on (source — state updates are not SSR-observable)", () => {
  assert.match(
    code,
    /setSubmissions\(\(count\) => count \+ 1\)/,
    "each submit increments the count",
  );
  assert.match(code, /setLoading\(true\)/, "a submit puts the demo into its loading state");
  assert.match(code, /useState\(initialLoading\)/, "the loading state seeds from the story's prop");
});

async function capture(initialLoading?: boolean): Promise<Demo> {
  const { React, renderToString } = await loadSsrCore();
  const { useAuthFormDemo } = await loadHelpers();
  let captured: Demo | undefined;
  function Probe(): null {
    captured = useAuthFormDemo(initialLoading);
    return null;
  }
  renderToString(React.createElement(Probe));
  if (captured === undefined) throw new Error("the probe did not render");
  return captured;
}

void describe("useAuthFormDemo probe", () => {
  void test("defaults: not loading, zero submissions, a submit handler", async () => {
    const demo = await capture();
    assert.equal(demo.loading, false, "stories start unsubmitted");
    assert.equal(demo.submissions, 0, "the count starts at zero");
    assert.equal(typeof demo.onSubmit, "function", "the submit intent is a handler");
  });

  void test("a story can seed the loading state", async () => {
    const demo = await capture(true);
    assert.equal(demo.loading, true, "the seeded loading state renders");
    assert.equal(demo.submissions, 0, "seeding loading is not a submission");
  });
});

// SSR splits the readout's text at the interpolation boundary
// ("Submissions: <!-- -->0"), so assertions run on the markup with
// React's text-separator comments removed.
const plainText = (html: string): string => html.replaceAll("<!-- -->", "");

void describe("auth story readout and stack SSR", () => {

  void test("SubmissionsReadout renders the count in its sentence", async () => {
    const { SubmissionsReadout } = await loadHelpers();
    const zero = plainText(await renderToHtml(<SubmissionsReadout submissions={0} />));
    assert.ok(zero.includes("Submissions: 0"), "a fresh story reads zero submissions");
    const seven = plainText(await renderToHtml(<SubmissionsReadout submissions={7} />));
    assert.ok(seven.includes("Submissions: 7"), "the readout tracks the count it is given");
  });

  void test("AuthFormStoryStack renders the form above its readout", async () => {
    const { AuthFormStoryStack } = await loadHelpers();
    const html = plainText(
      await renderToHtml(
        <AuthFormStoryStack submissions={2}>
          <span>THE FORM ITSELF</span>
        </AuthFormStoryStack>,
      ),
    );
    assert.ok(html.includes("THE FORM ITSELF"), "the story's form renders inside the stack");
    assert.ok(html.includes("Submissions: 2"), "the readout renders under the form");
    assert.ok(
      html.indexOf("THE FORM ITSELF") < html.indexOf("Submissions: 2"),
      "the form precedes the readout",
    );
  });
});
