import type { AdminSectionNavData } from "../AdminSectionNav.js";

import { adminSectionNavItems } from "./adminSectionNavItems.js";

export const adminDataQualityNavFixture: AdminSectionNavData = {
  items: [...adminSectionNavItems],
  current: "data-quality",
};
