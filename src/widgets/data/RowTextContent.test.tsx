/**
 * Tests for RowTextContent (#1032 tranche 6): the stacked
 * title/subtitle block shared by the card rows, plus the shared
 * RowSubtitleText line ListItem also composes. Both are internal
 * (not exported from the widgets barrel), so the runtime tests
 * load the built module directly, like LabelRow's tests.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { ReactNode } from "react";

import "../../../test/registerSvgStub.js";
import { loadInternalDist } from "../../../test/internalDist.js";
import { readCode } from "../../../test/sourceRead.js";
import { renderSsr } from "../../../test/ssrRuntime.js";

const code = readCode("src/widgets/data/RowTextContent.tsx");

type TestComponent = (props: Record<string, unknown>) => ReactNode;
type Module = { RowTextContent: TestComponent; RowSubtitleText: TestComponent };
let modulePromise: Promise<Module> | undefined;
function loadModule(): Promise<Module> {
  modulePromise ??= (async () => {
    const mod = (await import("../../../dist/widgets/data/RowTextContent.js")) as Record<
      string,
      unknown
    >;
    return {
      RowTextContent: mod.RowTextContent as TestComponent,
      RowSubtitleText: mod.RowSubtitleText as TestComponent,
    };
  })();
  return modulePromise;
}
async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { stripStyle: true });
}

void test("RowTextContent and RowSubtitleText are not exported from the built widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(dist.RowTextContent, undefined, "RowTextContent is row-internal, not a barrel export");
  const mod = await loadModule();
  assert.equal(typeof mod.RowTextContent, "function", "its built module loads directly");
  assert.equal(typeof mod.RowSubtitleText, "function", "the shared subtitle line loads directly");
});

void test("the subtitle renders only when present, through the shared RowSubtitleText", () => {
  assert.match(
    code,
    /\{subtitle \? <RowSubtitleText subtitle=\{subtitle\} decorative=\{decorative\} \/> : null\}/,
    "RowTextContent delegates its subtitle to the shared component",
  );
  assert.match(
    code,
    /fontWeight=\{tokens\.typography\.fontWeight\.semibold\}/,
    "the title renders semibold",
  );
  assert.match(code, /variant="hint"/, "the subtitle takes the hint variant");
  assert.match(
    code,
    /accessible=\{decorative \? false : undefined\}/,
    "the decorative flag hides the texts behind a link overlay's composed label",
  );
});

void describe("RowTextContent SSR", () => {
  void test("renders the title with its subtitle", async () => {
    const { RowTextContent } = await loadModule();
    const html = await renderToHtml(<RowTextContent title="Dinner" subtitle="Serves 4" />);
    assert.ok(html.includes("Dinner"), "the title renders");
    assert.ok(html.includes("Serves 4"), "the subtitle renders under the title");
    assert.ok(html.indexOf("Dinner") < html.indexOf("Serves 4"), "the subtitle follows the title");
  });
  void test("a missing or null subtitle renders the title alone", async () => {
    const { RowTextContent } = await loadModule();
    const missing = await renderToHtml(<RowTextContent title="Dinner" />);
    assert.ok(missing.includes("Dinner"), "the title renders without a subtitle");
    assert.ok(!missing.includes("Serves 4"), "no subtitle renders when none is given");
    const nulled = await renderToHtml(<RowTextContent title="Dinner" subtitle={null} />);
    assert.ok(nulled.includes("Dinner"), "the title renders with a null subtitle");
    assert.ok(!nulled.includes("Serves 4"), "a null subtitle renders no second line");
  });
  void test("RowSubtitleText renders its subtitle text on its own", async () => {
    const { RowSubtitleText } = await loadModule();
    const html = await renderToHtml(<RowSubtitleText subtitle="Serves 4" />);
    assert.ok(html.includes("Serves 4"), "the shared subtitle line renders its text");
  });
});
