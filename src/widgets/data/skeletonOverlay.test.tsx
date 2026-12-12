/**
 * Tests for SkeletonOverlayFrame (#1032 tranche 6): the
 * loading-overlay story frame — the skeleton variant of a surface
 * layered over the loaded surface at reduced opacity so a story
 * can verify the skeleton reproduces the original's shape. The
 * frame is story tooling (not exported from the widgets barrel),
 * so the runtime tests load its built module directly, like
 * LabelRow's tests.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { ReactNode } from "react";

import "../../../test/registerSvgStub.js";
import { loadInternalDist } from "../../../test/internalDist.js";
import { readCode } from "../../../test/sourceRead.js";
import { renderSsr } from "../../../test/ssrRuntime.js";

const code = readCode("src/widgets/data/skeletonOverlay.tsx");

type TestComponent = (props: Record<string, unknown>) => ReactNode;
let componentPromise: Promise<TestComponent> | undefined;
function loadComponent(): Promise<TestComponent> {
  componentPromise ??= (async () => {
    const mod = (await import("../../../dist/widgets/data/skeletonOverlay.js")) as Record<
      string,
      unknown
    >;
    return mod.SkeletonOverlayFrame as TestComponent;
  })();
  return componentPromise;
}
async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { stripStyle: true });
}

void test("SkeletonOverlayFrame is not exported from the built widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(
    dist.SkeletonOverlayFrame,
    undefined,
    "SkeletonOverlayFrame is story tooling, not a barrel export",
  );
  assert.equal(typeof (await loadComponent()), "function", "its built module loads directly");
});

void test("the overlay layer is absolute, translucent, and pointer-transparent", () => {
  assert.match(code, /position="absolute"/, "the skeleton layer positions over the loaded surface");
  assert.match(code, /opacity=\{0\.45\}/, "the skeleton layer renders at reduced opacity");
  assert.match(code, /pointerEvents="none"/, "the skeleton layer never intercepts presses");
  assert.match(
    code,
    /padding=\{overlayPadded \? "\$4" : undefined\}/,
    "overlayPadded pads the skeleton layer to align with a padded loaded surface",
  );
  assert.match(code, /position="relative"/, "the frame anchors the absolute layer");
});

void describe("SkeletonOverlayFrame SSR", () => {
  void test("renders both the loaded surface and the skeleton overlay", async () => {
    const SkeletonOverlayFrame = await loadComponent();
    const { createElement } = await import("react");
    const html = await renderToHtml(
      <SkeletonOverlayFrame
        overlay={createElement("span", null, "Skeleton shape")}
      >
        {createElement("span", null, "Loaded surface")}
      </SkeletonOverlayFrame>,
    );
    assert.ok(html.includes("Loaded surface"), "the loaded surface renders underneath");
    assert.ok(html.includes("Skeleton shape"), "the skeleton overlay renders over it");
    assert.ok(
      html.indexOf("Loaded surface") < html.indexOf("Skeleton shape"),
      "the overlay layers after (over) the loaded surface",
    );
  });
  void test("renders with its sizing and padding props", async () => {
    const SkeletonOverlayFrame = await loadComponent();
    const { createElement } = await import("react");
    const html = await renderToHtml(
      <SkeletonOverlayFrame
        maxWidth={430}
        p="m"
        overlayPadded={true}
        overlay={createElement("span", null, "Skeleton shape")}
      >
        {createElement("span", null, "Loaded surface")}
      </SkeletonOverlayFrame>,
    );
    assert.ok(html.includes("Loaded surface"), "the loaded surface renders in a sized frame");
    assert.ok(html.includes("Skeleton shape"), "the padded overlay renders in a sized frame");
  });
});
