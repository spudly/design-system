/* eslint-disable test-colocation/exact-base-name -- multi-module contract test: it pins the catalog view components in this directory together, so no single sibling module is its subject; colocated in src/views with the components it covers per Stephen's 2026-12-05 ruling on PR #1059 — aggregate tests live beside the subjects they cover, not in a shared test/ bucket */
/**
 * Contract test for the catalog components
 * (spudly/design-system#168/#119): CatalogHeader (a view since
 * #470), extracted from DiscoverPage in the public-pages
 * de-styling tranche so the catalog pages compose it and pass
 * data and callbacks only. The CatalogFiltersBar that shared
 * this contract was removed altogether in the #973 rework —
 * filtering lives in the search query's syntax qualifiers —
 * and its absence from the built views barrel is pinned below.
 *
 * There is deliberately no ListErrorState and no
 * ListLoadingFooter (Stephen's ruling on PR #320: no middleman
 * components): a list's error renders the Alert component
 * directly where it occurs, and a list's loading-more slot
 * renders the centered Spinner (Center + Spinner) directly.
 *
 * Converted from source scans to runtime checks in #733
 * tranche 5:
 * - The middleman absence check now runs against the built
 *   widgets module only; the former file-absence checks were
 *   deleted (file layout is implementation trivia — what
 *   ships is the contract).
 * - CatalogHeader's composition is pinned by SSR: its title
 *   renders over the controls composed in as children. The
 *   stack's owned geometry scan was deleted — a styled
 *   component's default geometry is not observable from the
 *   rendered output.
 * - The RecipesPage loading-state source scan was deleted:
 *   page composition is pinned by the pages' own tests, and
 *   this tranche does not read page source.
 *
 * Runtime assertions run against the built output: `npm run
 * build` first (the `test` script does both).
 */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ComponentType, ReactNode } from "react";

import { loadInternalDist } from "../../test/internalDist.js";

type TamaguiProviderType = ComponentType<{
  config?: unknown;
  defaultTheme?: string;
  children?: ReactNode;
}>;
type CatalogHeaderType = ComponentType<{ title: string; children?: ReactNode }>;
type CreateElement = (
  type: unknown,
  props: Record<string, unknown> | null,
  ...children: unknown[]
) => ReactNode;
type RenderToString = (element: ReactNode) => string;

type DistRuntime = {
  createTamaguiConfig: (theme: unknown) => unknown;
  baseTheme: unknown;
  CatalogHeader: CatalogHeaderType;
};

function toDistRuntime(dist: Record<string, unknown>): DistRuntime {
  return {
    createTamaguiConfig: dist.createTamaguiConfig as DistRuntime["createTamaguiConfig"],
    baseTheme: dist.baseTheme,
    CatalogHeader: dist.CatalogHeader as CatalogHeaderType,
  };
}

void test("the catalog views are exported from their built internal barrels", async () => {
  const distViews = (await import("../../dist/views/index.js")) as Record<string, unknown>;
  assert.equal(
    typeof distViews.CatalogHeader,
    "function",
    "CatalogHeader must be exported from the internal views barrel",
  );
  assert.equal(
    distViews.CatalogFiltersBar,
    undefined,
    "CatalogFiltersBar was removed in the #973 rework and must not be exported",
  );
});

void test("the middleman list states are not shipped (PR #320)", async () => {
  const dist = (await import("../../dist/widgets/index.js")) as Record<string, unknown>;
  for (const name of ["ListErrorState", "ListLoadingFooter", "ListLoadingState", "LoadingGate"]) {
    assert.equal(
      dist[name],
      undefined,
      `${name} must not be exported from the internal components barrel`,
    );
  }
});

void test("CatalogHeader renders its title as the heading over its controls", async () => {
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
