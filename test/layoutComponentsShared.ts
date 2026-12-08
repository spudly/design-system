/** Shared harness for the per-module tests split from layoutComponents.test.ts (#1103). */
import "./registerSvgStub.js";

/**
 * Contract tests for the purpose-named layout components
 * (spudly/design-system#119, Stephen's design correction
 * 2026-10-29): there is no generic parameterized Column/Row in
 * the page-facing API — each layout need ships as a separate
 * component named for what it contains, the component owns its
 * spacing outright, and call sites pass no spacing props at all
 * (no scale steps, no role/variant prop, no margins:
 * spaceBefore/spaceAfter are abolished in all cases, and
 * separation between blocks is the parent stack's gap).
 *
 * - ButtonRow: a row of action buttons — gap "m" (12px) and
 *   wrap. Separation from the content it follows is the
 *   parent's (a stack's gap, a card's internal gap), never the
 *   bar's own margin.
 * - FieldRow: a search field with its button — gap "s" (8px),
 *   stretch (the equal-height contract, #476: field and button
 *   render at one height; SearchRow, which differed only in
 *   that stretch, was consolidated into it — #481).
 * - Center: centers a single child — boolean `horizontal` /
 *   `vertical`, both defaulting to true, plus the semantic
 *   `fill` variant (grow to the parent's offered height).
 * #746 (2026-11-24) eliminated the style-only stack wrappers
 * (the rhythm family — CardStack, SectionStack, ListStack,
 * ButtonStack, FormStack, and the rest — and the alignment /
 * special family: BannerRow, CenteredRow, CompactRow, EndRow,
 * StartStack, PanelStack, HeroStack, ListHeaderStack,
 * SpacedTopStack, Grow, and the catalog columns/row):
 * their consumers compose Row / Col
 * directly with the matching semantic props, and the export
 * pins below hold that the wrappers do not survive as API.
 *
 * Converted from source scans to runtime checks in #981: the
 * layout components are plain function components, so each is
 * called directly and the element it returns is inspected —
 * the gap/wrap/stretch/centering props on the returned Row /
 * Col ARE the rendered contract (the ButtonRow.test.ts /
 * CenteredText.test.ts pattern). The fields' `grow` flag is
 * pinned on the built modules' type surfaces (built-artifact
 * reads). Deleted: the Omit / prop-shape source scans (types
 * are enforced by the TypeScript build, not a test), the
 * field grow-path geometry scans and Button's grow-basis
 * scan (styled-component geometry, not observable on the
 * returned elements), and the banned-prop source scan (the
 * prop surface is the built type surface, not a test).
 *
 * The dist import needs the harness's react-native-svg stub
 * registered first, so this file imports registerSvgStub.ts
 * before anything else.
 */


export type TestElement = {
  type: unknown;
  props: Record<string, unknown>;
};
export type TestComponent = (props: Record<string, unknown>) => TestElement;

