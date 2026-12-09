import type { AdminPageSection } from "../../eciperay/AdminPage.js";

/**
 * AdminPage fixture (#1111): the section entries the
 * AdminPage stories pass through the page's `sections` prop,
 * in the shape a real app host supplies — each admin section
 * as a label, a description, and a root-relative story
 * destination.
 */
export const adminPageFixture: { sections: AdminPageSection[] } = {
  sections: [
    {
      label: "Tags",
      description: "Manage the tags you apply to recipes.",
      href: "/admin/tags",
    },
    {
      label: "Data Quality",
      description: "Review recipes that need an image, provenance, or linking.",
      href: "/admin/data-quality",
    },
  ],
};
