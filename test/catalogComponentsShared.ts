/** Shared harness for the per-module tests split from catalogComponents.test.ts (#1103). */
import "./registerSvgStub.js";
import type { ComponentType, ReactNode } from "react";

/**
 * Contract test for the catalog components
 * (spudly/design-system#168/#119): CatalogHeader (a view since
 * #470), extracted from DiscoverPage in the public-pages
 * de-styling tranche so the catalog pages compose it and pass
 * data and callbacks only. The CatalogFiltersBar that shared
 * this contract was removed altogether in the #973 rework —
 * filtering lives in the search query's syntax qualifiers —
 * and its absence from the built per-component view surface is
 * pinned below.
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



export type TamaguiProviderType = ComponentType<{
  config?: unknown;
  defaultTheme?: string;
  children?: ReactNode;
}>;
type CatalogHeaderType = ComponentType<{ title: string; children?: ReactNode }>;
export type CreateElement = (
  type: unknown,
  props: Record<string, unknown> | null,
  ...children: unknown[]
) => ReactNode;
export type RenderToString = (element: ReactNode) => string;

type DistRuntime = {
  createTamaguiConfig: (theme: unknown) => unknown;
  baseTheme: unknown;
  CatalogHeader: CatalogHeaderType;
};

export function toDistRuntime(dist: Record<string, unknown>): DistRuntime {
  return {
    createTamaguiConfig: dist.createTamaguiConfig as DistRuntime["createTamaguiConfig"],
    baseTheme: dist.baseTheme,
    CatalogHeader: dist.CatalogHeader as CatalogHeaderType,
  };
}

