import { ActionBar } from "../../widgets/actions/ActionBar.js";
import { Tabs } from "../../widgets/actions/Tabs.js";

import { tabIconsById } from "./tabIconsById.js";

export type TabBarViewTab = {
  /** The tab's identity — the value `activeTabId` names and `onTabSelect` reports. */
  id: string;
  /** The tab's visible label — also its accessible name, unless `accessibilityLabel` overrides it. */
  label: string;
  /**
   * The tab's accessible name when it must differ from the
   * visible label; omit it and the label names the tab (the
   * DS tab contract).
   */
  accessibilityLabel?: string;
};

export type TabBarViewProps = {
  /** The tabs as data, in display order. */
  tabs: TabBarViewTab[];
  /** The active tab's id, or null when no tab is current. */
  activeTabId: string | null;
  /** Selection callback — reports the pressed tab's id; the host owns the state. */
  onTabSelect: (tabId: string) => void;
  /** The tab list's accessible name (e.g. "Eciperay sections"). */
  label?: string;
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
 * (id + label), the DS picks each tab's glyph from the
 * shared #880 map (`tabIconsById` — an unknown id renders
 * label-only), and the active/inactive ink comes from the
 * theme through the Tabs widget ($link / $textMuted — no
 * hard-coded colors).
 *
 * Composition: the ActionBar (bottom placement, flow
 * pinning) is the bar's surface — its top border is the
 * bar's inner edge — and the Tabs widget renders the tabs
 * themselves, so tab semantics (tablist, tab role,
 * selected state, arrow-key navigation) and glyph ink are
 * the one DS tab treatment, shared with TabbedShellPage.
 * The tabs switch in-page content from the host's point of
 * view (the host swaps its navigator's active route on
 * `onTabSelect`), so they are buttons with a callback, per
 * the navigation rule (#248) — never links.
 *
 * No icon name or component crosses the props (#880): a
 * tab's `id` is its only identity, and the view picks its
 * glyph.
 */
export function TabBarView({ tabs, activeTabId, onTabSelect, label }: TabBarViewProps) {
  return (
    <ActionBar placement="bottom" pinning="flow">
      <Tabs
        tabs={tabs.map((tab) => {
          const icon = tabIconsById[tab.id];
          const tabAccessibilityLabel = tab.accessibilityLabel;
          return {
            value: tab.id,
            label: tab.label,
            ...(icon === undefined ? null : { icon }),
            ...(tabAccessibilityLabel === undefined
              ? null
              : { accessibilityLabel: tabAccessibilityLabel }),
          };
        })}
        value={activeTabId ?? ""}
        onValueChange={onTabSelect}
        {...(label === undefined ? null : { label })}
      />
    </ActionBar>
  );
}
