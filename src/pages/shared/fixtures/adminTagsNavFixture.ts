import type { AdminSectionNavData } from "../AdminSectionNav.js";

import { adminSectionNavItems } from "./adminSectionNavItems.js";

export const adminTagsNavFixture: AdminSectionNavData = {
  items: [...adminSectionNavItems],
  current: "tags",
};
