import { iconsByName } from "../../icons/iconRegistry.js";
import {
  navItemIconsByKind,
  type AppTopBarNavItemKind,
} from "../../widgets/layout/AppTopBar.js";

export type NavIconViewProps = {
  /**
   * The nav item's semantic kind (#880): the section the item
   * leads to — the same `kind` a web nav item carries on
   * AppTopBar. The view, never the host, selects the glyph.
   */
  kind: AppTopBarNavItemKind;
  /**
   * Square size in px for the glyph. Defaults to Feather's
   * native 24 — the size react-navigation's tab bar asks its
   * icon renderer for.
   */
  size?: number;
  /**
   * Stroke color for the glyph: the tint the host's tab-bar
   * chrome supplies for the tab's state (react-navigation
   * passes the active/inactive tint as `color` to its icon
   * renderer). Omit it and the glyph inherits the surrounding
   * text color ("currentColor").
   */
  color?: string;
};

/**
 * NavIconView (#1093): the icon for one nav item, selected by
 * the item's semantic kind — the surface a react-navigation
 * host renders inside its `tabBarIcon` slot so the native tab
 * bar shows the SAME glyphs as web.
 *
 * Why this exists: web's nav icons render inside AppTopBar,
 * which maps each item's `kind` to a glyph from the DS icon
 * set (#880). A native host's bottom tab bar is
 * react-navigation's own chrome: its icon slot asks the HOST
 * to return an element per tab, and no DS surface renders in
 * that path — TabBarView (#933) is a whole DS-rendered bar,
 * not a per-tab icon. With nothing DS-owned to render there,
 * eciperay's host supplied no icon renderer at all and
 * react-navigation fell back to its MissingIcon placeholder
 * glyph, which Android renders as placeholder boxes
 * (spudly/eciperay#887). Stephen's direction on
 * spudly/eciperay#891: the host passes a type and the DS
 * chooses the icon from it.
 *
 * The contract is exactly that: the host passes the item's
 * `kind` (data — never an icon name, component, or glyph) plus
 * the size and tint its tab-bar chrome supplies, and this view
 * renders the glyph through AppTopBar's own kind → glyph map
 * (`navItemIconsByKind`), so the native tab bar and the web
 * top bar cannot drift on which glyph a kind gets.
 *
 * The view is decorative: the tab's label is its accessible
 * name (react-navigation renders the label beside this slot),
 * so the glyph carries no accessibility label.
 *
 * A named exception to the #298 pages-only rule, in the
 * #671/#876/#982/#983 form: this view and its prop type are
 * exported from the package root so a native host can compose
 * it inside library chrome no DS page renders. No icon name,
 * icon component, or glyph data is exported with it.
 */
export function NavIconView({ kind, size = 24, color }: NavIconViewProps) {
  const Glyph = iconsByName[navItemIconsByKind[kind]];
  return <Glyph size={size} {...(color === undefined ? null : { color })} />;
}
