/**
 * Tests for AdminSectionNav (#1032 tranche 9): the shared admin
 * section navigation (#1018) — it forwards the host's nav data
 * to the Tabs widget's link variant unchanged, marking the
 * host-supplied `current` section, under the fixed "Admin
 * sections" accessible name. The component is called directly
 * and the Tabs element it returns is inspected.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";

const code = readCode("src/pages/shared/AdminSectionNav.tsx");

type NavElement = {
  type: unknown;
  props: Record<string, unknown>;
};

type NavRuntime = {
  AdminSectionNav: (props: { nav: unknown }) => NavElement;
  Tabs: unknown;
};

let runtimePromise: Promise<NavRuntime> | undefined;
function loadRuntime(): Promise<NavRuntime> {
  runtimePromise ??= (async () => {
    const navModule = (await import("../../../dist/pages/shared/AdminSectionNav.js")) as Record<
      string,
      unknown
    >;
    const tabsModule = (await import("../../../dist/widgets/actions/Tabs.js")) as Record<
      string,
      unknown
    >;
    return {
      AdminSectionNav: navModule.AdminSectionNav as NavRuntime["AdminSectionNav"],
      Tabs: tabsModule.Tabs,
    };
  })();
  return runtimePromise;
}

const items = [
  { value: "tags", label: "Tags", href: "/admin/tags" },
  { value: "users", label: "Users", href: "/admin/users" },
];

void test("AdminSectionNav loads from its built pages/shared module", async () => {
  const { AdminSectionNav } = await loadRuntime();
  assert.equal(typeof AdminSectionNav, "function", "AdminSectionNav must be a function");
});

void test("the nav data crosses to Tabs unchanged: link variant, items by reference, current as value", async () => {
  const { AdminSectionNav, Tabs } = await loadRuntime();
  const tree = AdminSectionNav({ nav: { items, current: "users" } });
  assert.equal(tree.type, Tabs, "the sections render through the Tabs widget");
  assert.equal(tree.props.variant, "link", "sections are real links, not in-page tabs");
  assert.equal(tree.props.tabs, items, "the host's items array passes through by reference");
  assert.equal(tree.props.value, "users", "the host's current section is the selected value");
  assert.equal(tree.props.label, "Admin sections", "the tab list carries its accessible name");
});

void describe("AdminSectionNav current-section forwarding", () => {
  void test("a different current names a different selected tab — nothing is hard-coded", async () => {
    const { AdminSectionNav } = await loadRuntime();
    const tree = AdminSectionNav({ nav: { items, current: "tags" } });
    assert.equal(tree.props.value, "tags");
  });

  void test("the source carries no section destinations of its own (source)", () => {
    assert.doesNotMatch(code, /\/admin\//, "destinations are host data, never literals here");
    assert.match(code, /nav\.items/, "items come from the nav prop");
    assert.match(code, /nav\.current/, "the selected value comes from the nav prop");
  });
});
