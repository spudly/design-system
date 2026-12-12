/**
 * Tests for MediaRowTextContent (#1032 tranche 6): MediaRow's
 * text block — the title (with its optional warning indicator),
 * the wrapping subtitle flow with its inline action, and the
 * optional badge row. The component is internal (not exported
 * from the widgets barrel), so the runtime tests load its built
 * module directly, like LabelRow's tests.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { ReactNode } from "react";

import "../../../test/registerSvgStub.js";
import { loadInternalDist } from "../../../test/internalDist.js";
import { readCode } from "../../../test/sourceRead.js";
import { renderSsr } from "../../../test/ssrRuntime.js";

const code = readCode("src/widgets/data/MediaRowTextContent.tsx");

type TestComponent = (props: Record<string, unknown>) => ReactNode;
let componentPromise: Promise<TestComponent> | undefined;
function loadComponent(): Promise<TestComponent> {
  componentPromise ??= (async () => {
    const mod = (await import("../../../dist/widgets/data/MediaRowTextContent.js")) as Record<
      string,
      unknown
    >;
    return mod.MediaRowTextContent as TestComponent;
  })();
  return componentPromise;
}
async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { stripStyle: true });
}

void test("MediaRowTextContent is not exported from the built widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(
    dist.MediaRowTextContent,
    undefined,
    "MediaRowTextContent is MediaRow-internal — it must not be exported from the barrel",
  );
  assert.equal(typeof (await loadComponent()), "function", "its built module loads directly");
});

void test("the warning indicator, subtitle flow, and badge row follow their props", () => {
  assert.match(
    code,
    /<WarningIcon size=\{16\} color=\{tokens\.colors\.warning\.warning8\} \/>/,
    "a warningLabel renders the 16px warning icon beside the title",
  );
  assert.match(
    code,
    /\{subtitle \|\| subtitleAction \? \(/,
    "the subtitle flow renders when a subtitle or an action is given",
  );
  assert.match(code, /\{subtitleAction\}/, "the subtitle action flows inline after the subtitle");
  assert.match(
    code,
    /<Badge tone="accent">\{badgeLabel\}<\/Badge>/,
    "a badgeLabel renders through Badge's accent tone",
  );
  assert.match(
    code,
    /accessible=\{native \? false : undefined\}/,
    "on native the visible texts are decorative behind the overlay's composed label",
  );
});

void describe("MediaRowTextContent SSR", () => {
  void test("renders title, subtitle, action, and badge together", async () => {
    const MediaRowTextContent = await loadComponent();
    const { createElement } = await import("react");
    const html = await renderToHtml(
      <MediaRowTextContent
        title="Tomato Soup"
        subtitle="45 min"
        badgeLabel="New"
        subtitleAction={createElement("span", null, "Save for later")}
        native={false}
      />,
    );
    assert.ok(html.includes("Tomato Soup"), "the title renders");
    assert.ok(html.includes("45 min"), "the subtitle renders");
    assert.ok(html.includes("Save for later"), "the subtitle action renders inline");
    assert.ok(html.includes("New"), "the badge label renders");
  });
  void test("title-only renders no subtitle, action, or badge content", async () => {
    const MediaRowTextContent = await loadComponent();
    const html = await renderToHtml(<MediaRowTextContent title="Tomato Soup" native={false} />);
    assert.ok(html.includes("Tomato Soup"), "the title renders on its own");
    assert.ok(!html.includes("45 min"), "no subtitle renders when none is given");
    assert.ok(!html.includes("New"), "no badge renders when no badgeLabel is given");
  });
  void test("a subtitle action renders even without a subtitle", async () => {
    const MediaRowTextContent = await loadComponent();
    const { createElement } = await import("react");
    const html = await renderToHtml(
      <MediaRowTextContent
        title="Tomato Soup"
        subtitleAction={createElement("span", null, "Save for later")}
        native={false}
      />,
    );
    assert.ok(html.includes("Save for later"), "the action alone opens the subtitle flow");
  });
});
