/** Shared harness for the per-module tests split from icons.test.ts (#1103). */
import "./registerSvgStub.js";
import assert from "node:assert/strict";

/**
 * Contract test for the icons module (spudly/eciperay#246).
 *
 * The module is the design system's one icon set: official Feather
 * SVG element data rendered with react-native-svg (the sole
 * exception is MealsIcon's custom divided plate — Feather has no
 * plate glyph — pinned below). Its shape is a base `Icon` renderer
 * plus one module per icon, each embedding only its own glyph's
 * data and exporting one component under a semantic usage name
 * (PrintIcon, not "printer") — so unused icons tree-shake and call
 * sites never name the icon set. No Feather-set name API
 * (featherIconNames / featherIconElements / FeatherIcon) or app
 * mapping (tabIcons) exists here; the one name-based surface is
 * the DS's own semantic name registry (iconRegistry.ts, #438
 * Part 4), which maps the DS's semantic usage names to these
 * components for the DS's icon slots — it names neither the
 * Feather glyphs nor any app concept, and its contract lives in
 * iconRegistry.test.ts. This test pins: every icon component
 * passes its glyph data through the base Icon's `elements` prop,
 * each carries its glyph's official Feather data (printer /
 * share-2 in full — the two icons RecipeDetailPage needs,
 * spudly/design-system#187), no icon carries another icon's glyph,
 * the base Icon renders an SVG with Feather stroke treatment, and
 * — since #298 — the icons are internal only: the package exports
 * no ./icons subpath (the only subpaths are the #1254/#1260
 * per-brand styles.css build artifacts, which carry no module
 * surface).
 *
 * Converted from source scans to prop-capture checks in #733
 * tranche 2: each icon component is called directly and the
 * element it returns is inspected — the `elements` prop it passes
 * to the base Icon IS the rendered glyph data, so every glyph
 * invariant is observable without reading source. The one
 * remaining file read is package.json, a data file (not JS/TS
 * source), whose exports map is the #298 contract.
 */


/**
 * Semantic export name -> a distinctive literal from its glyph's
 * data. Every glyph's data is the official Feather data except
 * MealsIcon's: Feather has no plate icon, so MealsIcon carries an
 * original divided-plate design drawn to Feather's construction
 * specifications; its literal below is the plate's bottom half
 * portion, and its full structure is pinned by a dedicated test
 * below.
 */
export const ICONS: [string, string | null][] = [
  // AddIcon (two bare lines) and ShareIcon (circles and lines) have
  // no path literal; their data is pinned by dedicated tests below.
  ["AddIcon", null],
  ["AdminIcon", "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"],
  ["BackIcon", "12 19 5 12 12 5"],
  ["BookmarkIcon", "M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"],
  ["CloseIcon", null],
  ["CollapsedIcon", "6 9 12 15 18 9"],
  ["ErrorIcon", null],
  ["ExpandedIcon", "18 15 12 9 6 15"],
  ["FavoriteIcon", "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5"],
  ["FeedbackIcon", "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7"],
  ["HelpIcon", "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"],
  ["HomeIcon", "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"],
  ["InfoIcon", null],
  ["MealsIcon", "M2.62 13.5 A9.5 9.5 0 0 0 21.38 13.5 Z"],
  ["PrintIcon", "M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"],
  ["ProfileIcon", "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"],
  ["RecipesIcon", "M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"],
  ["ReviewIcon", "M3 11V9a4 4 0 0 1 4-4h14"],
  ["SearchIcon", null],
  ["SettingsIcon", "M19.4 15a1.65 1.65 0 0 0 .33 1.82"],
  ["ShareIcon", null],
  ["SharedIcon", "M23 21v-2a4 4 0 0 0-3-3.87"],
  ["SignOutIcon", "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"],
  ["SuccessIcon", "M22 11.08V12a10 10 0 1 1-5.93-9.14"],
  ["TagsIcon", "M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"],
  ["ThumbsDownIcon", "M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9"],
  ["TrashIcon", "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2"],
  ["VersesIcon", "M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"],
  ["WarningIcon", "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94"],
];

type IconElementData = Record<string, string>;

type ElementNode = {
  type: unknown;
  props: {
    elements?: IconElementData[];
    viewBox?: string;
    fill?: string;
    strokeLinecap?: string;
    strokeLinejoin?: string;
    rotate?: string;
    transition?: string;
    children?: ElementNode;
  };
};

type IconComponent = (props: { isOpen?: boolean; elements?: IconElementData[] }) => ElementNode;

type IconModule = Record<string, IconComponent>;

export async function loadIcon(name: string): Promise<IconModule> {
  return (await import(`../dist/icons/${name}.js`)) as IconModule;
}

/**
 * Call an icon component and capture the glyph data it passes to
 * the base Icon: the returned element must BE the base Icon with
 * an `elements` prop — that is the "renders through Icon" contract
 * in observable form.
 */
export async function elementsOf(name: string): Promise<IconElementData[]> {
  const { Icon } = await loadIcon("Icon");
  const mod = await loadIcon(name);
  const component = mod[name];
  assert.equal(typeof component, "function", `${name} is not exported as a component`);
  const element = component({});
  assert.equal(element.type, Icon, `${name} does not render through the base Icon`);
  const elements = element.props.elements;
  assert.ok(Array.isArray(elements) && elements.length > 0, `${name} passes no glyph data to Icon`);
  return elements;
}

export async function dataOf(name: string): Promise<string> {
  return JSON.stringify(await elementsOf(name));
}

