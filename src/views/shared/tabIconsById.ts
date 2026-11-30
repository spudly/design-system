import type { IconName } from "../../icons/iconRegistry.js";

/**
 * The glyph each known tab id renders with (#880, shared by
 * #933): the DS — not the host — selects tab icons, mapping a
 * tab's semantic identity (the `id` the host already passes)
 * to a name in the DS's internal icon set. One map consumed by
 * every DS surface that renders tabs (TabbedShellPage's tab
 * bar and the AppShellPage bottom tab bar via TabBarView), so
 * the shells cannot drift on which glyph an identity gets.
 *
 * A tab whose id is absent here renders with NO icon — the
 * documented default for unknown ids (e.g. Memorize's verses /
 * search / review / settings tabs, which render label-only).
 */
export const tabIconsById: Partial<Record<string, IconName>> = {
  add: "add",
  feedback: "feedback",
  home: "home",
  meals: "meals",
  profile: "profile",
  recipes: "recipes",
  shared: "shared",
  tags: "tags",
};
