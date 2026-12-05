/**
 * Admin section nav fixtures (#1018): the nav data objects the
 * admin page stories pass through each page's `adminNav` prop,
 * in the shape a real app host supplies — the two admin
 * sections as root-relative story destinations, with each
 * page's own section as `current`.
 */
export const adminSectionNavItems = [
  { value: "tags", label: "Tags", href: "/admin/tags" },
  { value: "data-quality", label: "Data Quality", href: "/admin/data-quality" },
] as const;
