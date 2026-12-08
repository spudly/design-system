/** Shared harness for the per-module tests split from landingComponents.test.ts (#1103). */
import "./registerSvgStub.js";

/**
 * Guard for the landing components (spudly/design-system#171,
 * extracted for #119, folded back 2026-10-29, geometry
 * re-extracted #119 tranche 2): Hero, CtaRow, and FeatureCard
 * were extracted from LandingPage in the public-pages
 * de-styling tranche, but Stephen's no-new-components rule for
 * tranche PRs (2026-10-29) required a tranche PR to add
 * nothing under src/widgets/ — they had no second consumer,
 * so they were composed back into LandingPage. Tranche 2 of
 * the refreshed #119 inventory superseded the guard for the
 * geometry: the hero, CTA-row, and grid geometry now live in
 * the generic widgets — StackedButtonRow and CardGrid (the
 * hero's geometry lived in HeroStack until #746 eliminated it
 * for a Col composition in the page; CardGrid returns under
 * its old name as a generic card grid, not the page-specific
 * component that was eliminated), while Hero, CtaRow, and
 * FeatureCard stay eliminated.
 *
 * (There is also no CtaLink component: it duplicated Button's
 * href form and was deleted on Stephen's ruling on PR #311 —
 * the landing's CTAs are <Button href>. The page-level SSR
 * pins for the rendered anchors and headings live in
 * src/pages/eciperay/LandingPage.test.ts.)
 *
 * Converted from source scans to runtime checks in #981: the
 * eliminated components' absence is pinned on the built
 * widgets surface (runtime exports and the built barrel's
 * type surface), and the treatments are pinned where they now
 * live by calling StackedButtonRow and CardGrid directly and
 * inspecting the elements they return — CardGrid's clone
 * sizing (flex 1, 260px basis, the $2 internal rhythm) is on
 * the returned children. Deleted: the file-absence checks
 * (absence of a source file is not a runtime contract; the
 * built surface above is what consumers can reach) and the
 * LandingPage composition scans (page-composition scans are
 * pinned by the page's own tests).
 */



export type TestElement = {
  type: unknown;
  props: Record<string, unknown>;
};
export type TestComponent = (props: Record<string, unknown>) => TestElement;

export function flatItems(element: TestElement): TestElement[] {
  const children: unknown = element.props.children;
  const list: unknown[] = Array.isArray(children) ? children.flat() : [children];
  return list as TestElement[];
}

export const ELIMINATED = ["Hero", "CtaRow", "FeatureCard"];

