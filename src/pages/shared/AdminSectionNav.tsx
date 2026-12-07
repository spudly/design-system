/* eslint-disable test-colocation/exact-base-name -- this file is the alphabetically first source in src/pages/shared, so the test-colocation rule's companion scan reports the aggregate page tests colocated in this directory (AuthPagesVoice, StandalonePagesVoice, UtilityPagesVoice, servingsScaleControls) against it; each is a deliberate multi-page test carrying its own reasoned disable in its header */
import { Tabs } from "../../widgets/actions/Tabs.js";

/**
 * AdminSectionNav (#1018): the shared admin section navigation
 * both eciperay admin pages render — TagsPage and
 * AdminDataQualityPage previously carried no navigation at all,
 * so neither admin page was reachable from the other.
 *
 * The DS owns the composition and styling; the host supplies
 * the destinations as DATA in the BigFooterData pattern: one
 * `AdminSectionNavData` object naming every admin section as a
 * link item (label + real href, per Stephen's link-naming rule —
 * a navigating control is a link with an href, never a callback)
 * plus the `current` section's value, which the host derives
 * from its route. The sections render through the Tabs widget's
 * link variant, so each item is a real anchor and the current
 * section is marked `aria-current="page"` on web (selected on
 * native) with the active tab treatment. Internal to the pages
 * layer — hosts consume it through the pages' `adminNav` prop,
 * never directly.
 */
export type AdminSectionNavItem = {
  /** The section's identity; a page's `current` names one of these. */
  value: string;
  label: string;
  /**
   * The section's destination — a link item navigates (#248).
   * Native contract (shared by every DS href form): the href is
   * forwarded verbatim to the platform link path, which requires
   * a scheme-bearing URL an installed app can open — so on native
   * the host passes absolute URLs (the app's deep-link scheme or
   * https URLs); root-relative paths are web-form destinations.
   */
  href: string;
};

export type AdminSectionNavData = {
  items: AdminSectionNavItem[];
  /** The value of the section the page rendering the nav belongs to. */
  current: string;
};

export function AdminSectionNav({
  nav,
}: {
  /** The admin section navigation data: the section items to render as tabs, with the rendering page's section marked as `current`. */
  nav: AdminSectionNavData;
}) {
  return <Tabs variant="link" tabs={nav.items} value={nav.current} label="Admin sections" />;
}
