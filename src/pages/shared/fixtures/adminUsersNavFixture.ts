import type { AdminSectionNavData } from "../AdminSectionNav.js";

import { adminSectionNavItems } from "./adminSectionNavItems.js";

export const adminUsersNavFixture: AdminSectionNavData = {
  items: [
    ...adminSectionNavItems,
    { value: "users", label: "Users", href: "/admin/users" },
  ],
  current: "users",
};
