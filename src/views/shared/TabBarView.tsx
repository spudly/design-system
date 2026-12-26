import type { ReactNode } from "react";

import { ActionBar } from "../../widgets/actions/ActionBar.js";
import { Tabs } from "../../widgets/actions/Tabs.js";

import { navItemIconFor, type NavItemType } from "./tabIconsById.js";

/**
 * How the shell presents its surface (#1181): `standard` is
 * the tabbed presentation (a tab selected, the tab bar
 * rendered); `immersive` is a full-screen surface with NO
 * tab selected and NO tab bar — cook mode and the
 * memorization drill — entered and exited through host
 * callbacks. This generalizes TabbedShellPage's override
 * (`activeTabId: null` + override surface) into the
 * AppShellPage tabBar contract. The drill presentation (a
 * pushed surface inside a section, contextual header and
 * tab bar still present) is unchanged and is not this.
 */
export type TabBarViewPresentation = "standard" | "immersive";

/** The nav-item type a bottom-nav tab renders its DS icon for (#1079): the shared nav-item enum, aliased per the view-prop rule. */
export type TabBarViewTabType = NavItemType;

export type TabBarViewTab = {
  /** The tab's identity — the value `activeTabId` names and `onTabSelect` reports. It is NOT the icon contract: pass `type` for the icon. */
  id: string;
  /**
   * The tab's nav-item type (#1079): the semantic section it
   * leads to (e.g. "recipes", "meals", "profile"). The DS
   * renders its own web icon for the type, on web and native
   * alike — hosts never supply an icon. This is the documented
   * host contract. Omit it and the view falls back to the
   * legacy #880 lookup of `id` against the same enum (an `id`
   * equal to a type name renders that type's glyph); a tab
   * with neither renders label-only.
   */
  type?: TabBarViewTabType;
  /** The tab's visible label — also its accessible name, unless `accessibilityLabel` overrides it. */
  label: string;
  /**
   * The tab's accessible name when it must differ from the
   * visible label; omit it and the label names the tab (the
   * DS tab contract).
   */
  accessibilityLabel?: string;
  /**
   * The tab's badge (#1310): a short host-formatted count
   * (e.g. "3", "99+") the DS renders as a Badge pill on the
   * tab item, so a host section can carry a badge count
   * through the tabBar data contract (the eciperay #1057
   * adoption passes sections as `[{id, type, label, badge?}]`).
   * The host formats the value — the DS renders the string
   * verbatim and owns no count logic. Omit it and the tab
   * renders badge-free, exactly as before.
   */
  badge?: string;
};

export type TabBarViewProps = {
  /** The tabs as data, in display order. */
  tabs: TabBarViewTab[];
  /** The active tab's id, or null when no tab is current. In the immersive presentation it must be null. */
  activeTabId: string | null;
  /** Selection callback — reports the pressed tab's id; the host owns the state. */
  onTabSelect: (tabId: string) => void;
  /** The tab list's accessible name (e.g. "Eciperay sections"). */
  label?: string;
  /**
   * The presentation (#1181): omit or pass "standard" for the
   * tabbed presentation. Pass "immersive" — together with
   * `activeTabId: null` and `immersiveContent` — for a
   * full-screen surface: the tab bar is suppressed and the
   * shell renders the immersive content instead of its
   * regular content.
   */
  presentation?: TabBarViewPresentation;
  /**
   * The immersive (override) surface (#1181): the host's
   * full-screen content for the immersive presentation,
   * rendered by the shell through its lazy slot in place of
   * the regular content. Its exit is a host callback inside
   * the surface itself (selecting a tab is not available —
   * the bar is suppressed). Ignored in the standard
   * presentation.
   */
  immersiveContent?: ReactNode;
};

/**
 * TabBarView (#933): the bottom tab bar for native hosts, as
 * an internal view — the AppShellPage renders it from the
 * page's `tabBar` data prop (the #879 banner pattern: the
 * view is NOT exported; the shell renders it internally).
 *
 * Why this exists: react-navigation's own tab bar is the
 * library's chrome — no DS surface renders in that path, and
 * after eciperay #668 deleted the host's local Icon component
 * the app tabs rendered label-only with host hard-coded
 * tints. This view is the DS-owned bar the host's shell
 * renders instead: the host passes tab identity as data
 * (id + label + the tab's nav-item `type`, #1079), the DS
 * picks each tab's glyph from the shared nav-item map
 * (`navItemIconsByType` — the explicit `type` wins, the
 * legacy #880 id lookup is the fallback, and a tab with
 * neither renders label-only), and the active/inactive ink comes from the
 * theme through the Tabs widget ($link / $textMuted — no
 * hard-coded colors).
 *
 * Composition: the ActionBar (bottom placement, flow
 * pinning) is the bar's surface — its top border is the
 * bar's inner edge — and the Tabs widget renders the tabs
 * themselves, so tab semantics (tablist, tab role,
 * selected state, arrow-key navigation) and glyph ink are
 * the one DS tab treatment, shared with TabbedShellPage.
 * A tab's optional `badge` (#1310) forwards to the Tabs
 * widget the same way, which renders it as the shared
 * Badge pill on the tab item.
 * The tabs switch in-page content from the host's point of
 * view (the host swaps its navigator's active route on
 * `onTabSelect`), so they are buttons with a callback, per
 * the navigation rule (#248) — never links.
 *
 * No icon name or component crosses the props (#880/#1079):
 * a tab's `type` is its only icon input, and the view picks
 * its glyph — the same DS web icon on web and native.
 */
export function TabBarView({ tabs, activeTabId, onTabSelect, label, presentation }: TabBarViewProps) {
  // Immersive (#1181): no tab selected, no tab bar — the shell
  // renders the immersive content itself, so the bar renders
  // nothing even if it is mounted directly.
  if (presentation === "immersive") return null;
  return (
    // px="s" (#1182): the bar's default "l" horizontal padding
    // plus the tabs' natural width overflowed a phone-width
    // (430px) surface — the last tab hung past the bar's edge.
    // The tighter horizontal padding, with the Tabs widget's
    // own tighter tab frame and shrink rule, fits the bar.
    <ActionBar placement="bottom" pinning="flow" px="s">
      <Tabs
        tabs={tabs.map((tab) => {
          const icon = navItemIconFor(tab);
          const tabAccessibilityLabel = tab.accessibilityLabel;
          return {
            value: tab.id,
            label: tab.label,
            ...(icon === undefined ? null : { icon }),
            ...(tabAccessibilityLabel === undefined
              ? null
              : { accessibilityLabel: tabAccessibilityLabel }),
            ...(tab.badge === undefined ? null : { badge: tab.badge }),
          };
        })}
        value={activeTabId ?? ""}
        onValueChange={onTabSelect}
        {...(label === undefined ? null : { label })}
      />
    </ActionBar>
  );
}
