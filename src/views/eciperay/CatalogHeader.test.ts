/** Per-module tests split from TitledBannerViewsVoice.test.ts (#1103). */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as titledBannerViewsVoice from "../../../test/titledBannerViewsVoiceShared.js";
import { loadInternalDist } from "../../../test/internalDist.js";
import * as catalogComponents from "../../../test/catalogComponentsShared.js";
import type { TamaguiProviderType, CreateElement, RenderToString } from "../../../test/catalogComponentsShared.js";

void test("CatalogHeader reads no voice slots — its title is caller-supplied", async () => {
  const { loadRuntime, render } = titledBannerViewsVoice;
  const { h, CatalogHeader } = await loadRuntime();
  const html = await render(
    h(CatalogHeader, { title: "Recipes" }, h("span", null, "CONTROLS")),
    false,
  );
  assert.ok(html.includes("Recipes"), "the caller title renders with no provider");
});

void test("the catalog views are exported from their built internal barrels", async () => {
  const distViews = (await import("../../../dist/views/eciperay/CatalogHeader.js")) as Record<string, unknown>;
  assert.equal(
    typeof distViews.CatalogHeader,
    "function",
    "CatalogHeader must be exported from the internal per-component view surface",
  );
  assert.equal(
    distViews.CatalogFiltersBar,
    undefined,
    "CatalogFiltersBar was removed in the #973 rework and must not be exported",
  );
});

void test("the middleman list states are not shipped (PR #320)", async () => {
  const { loadWidgetsDist } = await import("../../../test/widgetsDist.js");
  const dist = await loadWidgetsDist();
  for (const name of ["ListErrorState", "ListLoadingFooter", "ListLoadingState", "LoadingGate"]) {
    assert.equal(
      dist[name],
      undefined,
      `${name} must not be exported from any widget module`,
    );
  }
});

void test("CatalogHeader renders its title as the heading over its controls", async () => {
  const { toDistRuntime } = catalogComponents;
  const { createElement: h } = (await import("react")) as unknown as {
    createElement: CreateElement;
  };
  const { renderToString } = (await import("react-dom/server")) as {
    renderToString: RenderToString;
  };
  const tamaguiModule = (await import("tamagui")) as Record<string, unknown>;
  const TamaguiProvider = tamaguiModule.TamaguiProvider as TamaguiProviderType;
  const dist = toDistRuntime(await loadInternalDist());
  const config = dist.createTamaguiConfig(dist.baseTheme);
  const html = renderToString(
    h(
      TamaguiProvider,
      { config, defaultTheme: "light" },
      h(dist.CatalogHeader, { title: "Recipes" }, h("span", null, "CONTROLS")),
    ),
  );
  assert.ok(html.includes("Recipes"), "the title renders");
  assert.ok(html.includes("CONTROLS"), "the controls compose in as the children");
  assert.ok(
    html.indexOf("Recipes") < html.indexOf("CONTROLS"),
    "the title renders over its controls",
  );
});
