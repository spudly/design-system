import type { IconName } from "../../icons/iconRegistry.js";

/**
 * The nav-item types a host may pass (#1079, extending #880):
 * the semantic section a nav / tab item leads to, named as
 * data. This is the ONE enum shared by every DS nav surface —
 * the AppTopBar web nav (whose `kind` is this type), the
 * AppShellPage bottom tab bar (TabBarView's tab `type`), and
 * TabbedShellPage's button-form tabs (their `type`) — derived
 * from the existing web nav items (Home, Recipes, Meals,
 * Shared, Add, Tags, Profile, Feedback). Note the meal-plans
 * section is `meals`, the name the web nav already uses.
 * `admin` joined the set in #1110: eciperay's top nav carries
 * an Admin item for admin users, which previously rendered
 * label-only for want of a type.
 *
 * The DS — not the host — selects the icon each type renders
 * with: `navItemIconsByType` maps every type to the same DS
 * web icon on web and native alike, so the platforms cannot
 * drift and hosts never supply an icon name or component
 * (eciperay #887: host-supplied tab icons rendered as
 * placeholder boxes on Android).
 */
export type NavItemType =
  | "add"
  | "admin"
  | "feedback"
  | "home"
  | "meals"
  | "profile"
  | "recipes"
  | "shared"
  | "tags";

/** The DS web icon each nav-item type renders with, on web and native alike (#1079). */
export const navItemIconsByType: Record<NavItemType, IconName> = {
  add: "add",
  admin: "admin",
  feedback: "feedback",
  home: "home",
  meals: "meals",
  profile: "profile",
  recipes: "recipes",
  shared: "shared",
  tags: "tags",
};

/**
 * Legacy id lookup (#880), retained as the fallback for tab
 * data that carries no explicit `type`: a tab whose `id`
 * happens to equal a nav-item type renders that type's glyph.
 * New host code must pass `type` explicitly — the `id` is the
 * item's identity (the value selection reports), not its icon
 * contract.
 */
const tabIconsById: Partial<Record<string, IconName>> = navItemIconsByType;

/**
 * Resolve the glyph for a nav / tab item: its explicit `type`
 * wins; with no `type`, fall back to the legacy #880 id lookup
 * so existing hosts and stories keep their icons; otherwise
 * undefined — the item renders label-only.
 */
export function navItemIconFor(item: { id: string; type?: NavItemType }): IconName | undefined {
  if (item.type !== undefined) return navItemIconsByType[item.type];
  return tabIconsById[item.id];
}
