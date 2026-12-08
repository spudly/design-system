import type { AdminSectionNavData } from "../AdminSectionNav.js";

/**
 * Admin landing nav fixture (#1111): the nav data object the
 * AdminPage stories pass through the page's `adminNav` prop,
 * in the shape a real app host supplies — the three admin
 * sections (Admin, Tags, Data Quality) as root-relative story
 * destinations, with the landing page's own section as
 * `current`.
 */
export const adminLandingNavFixture: AdminSectionNavData = {
  items: [
    { value: "admin", label: "Admin", href: "/admin" },
    { value: "tags", label: "Tags", href: "/admin/tags" },
    { value: "data-quality", label: "Data Quality", href: "/admin/data-quality" },
  ],
  current: "admin",
};
