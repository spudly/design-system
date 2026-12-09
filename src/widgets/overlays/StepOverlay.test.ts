/**
 * Contract test for StepOverlay (spudly/design-system#119, the
 * meals & planning tranche): the full-screen step-reader shell
 * extracted from MealCookingModePage — a dark absolute-fill
 * shell, a translucent Done pill pinned top-right, eyebrow
 * lines over the step body at reading size, and the caller's
 * step navigation below.
 *
 * The pins hold the shell's treatment: the Done pill carries
 * the button semantics through the platform translator (#237)
 * with web keyboard activation, its fill is a layered-opacity
 * surface (the page's recorded deviation: theme-correct alpha
 * instead of hex-alpha suffixes), the eyebrows are the
 * uppercased 60%-opacity lines, and the body sets no
 * font-size-derived lineHeight (the #162 ban).
 *
 * #332 adds two contract pins: the body sits in a bounded
 * scroll region whose content container grows to the region's
 * height (so short bodies keep the vertically centered
 * treatment while long bodies scroll instead of clipping, with
 * the Done pill a fixed sibling outside the region), and the
 * shell manages focus — dialog semantics through the platform
 * split (dialogRoleProps) and a web mount focus move into the
 * shell.
 *
 * #1124 moves the caller's navigation OUT of the scroll
 * region: it renders pinned to the bottom of the overlay as a
 * sibling below the region, so the region reserves its space,
 * it sits at the bottom edge at a consistent position
 * regardless of body length, and it never overlaps the body
 * text or scrolls off-screen on a long step.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";
import { loadInternalDist } from "../../../test/internalDist.js";

const code = readCode("src/widgets/overlays/StepOverlay.tsx");

void test("StepOverlay is exported from the built internal components barrel", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  assert.equal(
    typeof dist.StepOverlay,
    "function",
    "StepOverlay must be exported from the internal components barrel",
  );
});

void test("the shell fills its positioned ancestor on the dark step-10 surface", () => {
  assert.match(code, /position="absolute"/);
  assert.match(code, /backgroundColor=\{tokens\.colors\.gray\.gray10\}/);
});

void test("the body scrolls in a bounded region; short bodies stay centered (#332)", () => {
  // The region is a ScrollView the shell bounds with flex, its
  // content container grows to the region's height, and the
  // column inside keeps the centered treatment and the shell's
  // former horizontal inset.
  assert.match(code, /<ScrollView\s+flex=\{1\}/);
  assert.match(code, /keyboardShouldPersistTaps="handled"/);
  assert.match(code, /contentContainerStyle=\{scrollContentContainerStyle\}/);
  assert.match(
    code,
    /const scrollContentContainerStyle = \{ flexGrow: 1, justifyContent: "center" \} as const;/,
  );
  // #746: the inset column is a Col — $6 (24px) is the xl
  // subset size on the px prop; $12 (48px) fits no subset
  // size and rides the style channel as paddingBlock.
  assert.match(code, /<Col px="xl" style=\{\{ paddingBlock: 48 \}\}>/);
  assert.match(code, /px="xl"/);
  // The reading measure lives inside the shell (#729): the
  // scroll content is wrapped in PageContentColumn, so the
  // step text keeps the #628 desktop measure even when the
  // shell's backdrop fills a full-width region (the cooking
  // pages' overlay mode).
  assert.match(code, /import \{ PageContentColumn \} from "\.\.\/layout\/PageContentColumn\.js";/);
  assert.match(code, /<PageContentColumn>\s*<Col px="xl" style=\{\{ paddingBlock: 48 \}\}>/);
  // The Done pill is NOT inside the scroll region: it renders
  // after the region closes, a fixed sibling of it, so it stays
  // pinned and reachable at any scroll position.
  const regionEnd = code.indexOf("</ScrollView>");
  const pill = code.indexOf('accessibilityRole: "button"');
  assert.ok(
    regionEnd !== -1 && pill > regionEnd,
    "the Done pill renders outside the scroll region",
  );
  // The step navigation is NOT inside the scroll region
  // (#1124): the children render after the region closes, in
  // the pinned footer below it, gated on step mode (no panel)
  // so panel mode renders no navigation. The footer keeps the
  // reading measure and the scroll column's inset, with the
  // shell's 48px bottom inset moved to the footer.
  const nav = code.indexOf("{children}");
  assert.ok(nav > regionEnd, "the step navigation renders outside the scroll region");
  assert.match(code, /\{!panel && children \? \(/);
  assert.match(code, /<Col px="xl" style=\{\{ paddingBlockStart: 16, paddingBlockEnd: 48 \}\}>/);
  // The pill's fill is opaque to content scrolling beneath it:
  // the pill paints the shell's own color as the base under
  // its layered 10% surface, so the composite over the shell
  // is unchanged but scrolled text cannot show through (#332)
  // — the gray-10 paint appears twice, shell and pill.
  assert.equal((code.match(/backgroundColor=\{tokens\.colors\.gray\.gray10\}/g) ?? []).length, 2);
});

void test("the shell manages focus: dialog semantics and a web mount focus move (#332)", () => {
  // Dialog semantics go through the platform split — `dialog`
  // is an ARIA-only role (no RN accessibilityRole member), so
  // the shell spreads dialogRoleProps and never passes the
  // literal as an accessibilityRole.
  // #746: the spreads ride a Record cast — ColProps'
  // exactOptionalPropertyTypes rejects the translators'
  // optional-undefined members; the spread itself is unchanged.
  assert.match(code, /\{\.\.\.\(dialogRoleProps\)\}/);
  assert.ok(!code.includes('accessibilityRole: "dialog"'), "dialog never routes as an RN role");
  // The dialog is named for its title, through the translator.
  assert.match(code, /\{\.\.\.platformAccessibilityProps\(\{ accessibilityLabel: title \}\)\}/);
  // The shell is the focus target: focusable but never a tab
  // stop, and the mount effect moves web focus into it once.
  assert.match(code, /tabIndex=\{-1\}/);
  assert.match(code, /useEffect\(\(\) => \{\s+if \(!isWeb\) \{\s+return;\s+\}/);
  assert.match(code, /node\?\.focus\?\.\(\)/);
  assert.match(code, /\}, \[\]\);/);
  // On unmount, focus returns to the element that held it
  // before the overlay opened, when it is still in the tree.
  assert.match(code, /const previouslyFocused = document\.activeElement as HTMLElement \| null;/);
  assert.match(code, /document\.contains\(previouslyFocused\)/);
  assert.match(code, /previouslyFocused\.focus\(\)/);
  // Focus containment: the shell's keydown handler wraps Tab
  // and Shift+Tab at the overlay's first and last focusable
  // controls, so keyboard focus cannot escape into the
  // covered content behind the overlay.
  assert.match(code, /onKeyDown=\{handleShellKeyDown\}/);
  assert.match(code, /event\.key !== "Tab"/);
  assert.match(code, /last\.focus\(\)/);
  assert.match(code, /first\.focus\(\)/);
  // Candidates are filtered to effective tab stops: an
  // element the selector matches but Tab skips (a negative
  // tabIndex) must not count as the first or last stop.
  assert.match(code, /element\.tabIndex >= 0/);
});

void test("the Done pill routes its button semantics through the translator (#237)", () => {
  assert.match(
    code,
    /\{\.\.\.platformAccessibilityProps\(\{\s+accessibilityRole: "button",\s+accessibilityLabel: resolvedDoneLabel,\s+\}\)\}/,
  );
  assert.match(code, /onPress=\{onDone\}/);
  assert.match(code, /tabIndex=\{0\}/);
  assert.match(code, /opacity=\{0\.1\}/);
  assert.match(code, /if \(!event\.repeat\) \{\s+onDone\?\.\(\);\s+\}/);
});

void test("panel mode renders the panel instead of the step content, with no Done pill (#871)", () => {
  // The step props become optional and the panel prop joins
  // them: panel mode needs the shell but none of the step
  // content, and its own actions are its exits.
  assert.match(code, /stepLabel\?: string;/);
  assert.match(code, /body\?: string;/);
  assert.match(code, /onDone\?: \(\) => void;/);
  assert.match(code, /panel\?: ReactNode;/);
  // The column branches on the panel: the panel renders under
  // the title eyebrow, and the step label/body path is the
  // other branch.
  const panelBranch = code.indexOf("panel ? (");
  assert.ok(panelBranch !== -1, "the scroll column must branch on the panel");
  assert.ok(
    code.indexOf("{panel}", panelBranch) > panelBranch,
    "the panel renders inside its branch",
  );
  assert.ok(
    code.indexOf("{stepLabel}", panelBranch) > panelBranch,
    "the step label renders only in the step branch",
  );
  // The navigation children render in the pinned footer
  // (#1124), gated on the panel's absence, so panel mode
  // renders no step navigation.
  assert.match(code, /\{!panel && children \? \(/);
  // The Done pill renders only when onDone is provided.
  assert.match(code, /\{onDone \? \(\s*<Col\s+position="absolute"/);
});

void test("the header treatment: uppercased eyebrows at 60% over the body at reading size", () => {
  assert.equal((code.match(/textTransform="uppercase"/g) ?? []).length, 2);
  assert.equal((code.match(/opacity=\{0\.6\}/g) ?? []).length, 2);
  assert.match(code, /fontSize=\{tokens\.typography\.fontSize\["2xl"\]\}/);
  assert.ok(!code.includes("lineHeight"), "no lineHeight — the #162 ban");
});
