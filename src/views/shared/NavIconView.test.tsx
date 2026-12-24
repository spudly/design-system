/**
 * Contract + behavior tests for NavIconView (#1093): the
 * per-tab nav icon a react-navigation host renders inside
 * the library's `tabBarIcon` slot — the host passes the nav
 * item's semantic kind, the DS chooses the glyph (Stephen's
 * direction on spudly/eciperay#891).
 *
 * The contracts pinned here:
 * 1. The view ships in the built per-component view module AND on the
 *    built package root — the #1093 named exception to the
 *    #298 pages-only rule — while no icon name, icon
 *    component, or glyph data joins it there.
 * 2. Kind → glyph: the view resolves the kind through
 *    AppTopBar's own `navItemIconsByKind` map (the map web's
 *    top bar renders from), so a kind renders the identical
 *    glyph component on native and web, at the size and
 *    tint the host's chrome supplied; size defaults to 24
 *    and an omitted tint forwards no color (the glyph
 *    inherits "currentColor").
 * 3. The props are kind + size + color only — no icon name,
 *    component, or styling prop crosses them.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { readRepoFile } from "../../../test/sourceRead.js";
import { loadInternalDist } from "../../../test/internalDist.js";

type TestElement = {
  type: unknown;
  props: Record<string, unknown>;
};

const kinds = [
  "add",
  "admin",
  "feedback",
  "find",
  "home",
  "meals",
  "profile",
  "recipes",
  "review",
  "settings",
  "shared",
  "tags",
  "verses",
] as const;

void test("the view ships in the built per-component view module (the ./views subpath; #1093 exception, #1258)", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.NavIconView, "function");
  const viewsTypes = readRepoFile("dist/views/shared/NavIconView.d.ts");
  assert.match(viewsTypes, /NavIconView/, "the views subpath carries the #1093 named exception");
  const ownTypes = readRepoFile("dist/views/shared/NavIconView.d.ts");
  assert.doesNotMatch(ownTypes, /iconsByName|IconName/, "no icon registry crosses through the view");
});

void test("each kind renders the glyph AppTopBar's map selects for it, at the supplied size and tint", async () => {
  const dist = await loadInternalDist();
  const NavIconView = dist.NavIconView as (props: Record<string, unknown>) => TestElement;
  const icons = (await import("../../../dist/icons/iconRegistry.js")) as {
    iconsByName: Record<string, unknown>;
  };
  const topBar = (await import("../../../dist/widgets/layout/AppTopBar.js")) as {
    navItemIconsByKind: Record<string, string>;
  };
  for (const kind of kinds) {
    const tree = NavIconView({ kind, size: 20, color: "#123456" });
    const iconName = topBar.navItemIconsByKind[kind];
    assert.ok(iconName, `${kind} has a web glyph in AppTopBar's map`);
    assert.equal(
      tree.type,
      icons.iconsByName[iconName],
      `${kind} renders web's glyph (${iconName})`,
    );
    assert.equal(tree.props.size, 20, `${kind} forwards the supplied size`);
    assert.equal(tree.props.color, "#123456", `${kind} forwards the supplied tint`);
  }
});

void test("size defaults to 24 and an omitted tint forwards no color", async () => {
  const dist = await loadInternalDist();
  const NavIconView = dist.NavIconView as (props: Record<string, unknown>) => TestElement;
  const tree = NavIconView({ kind: "home" });
  assert.equal(tree.props.size, 24);
  assert.ok(!("color" in tree.props), "no color prop — the glyph inherits currentColor");
});

void test("the props are kind, size, and color only — no icon name or styling prop", () => {
  const source = readRepoFile("src/views/shared/NavIconView.tsx");
  const start = source.indexOf("export type NavIconViewProps = {");
  assert.ok(start !== -1, "NavIconViewProps must be an exported object type");
  const end = source.indexOf("};", start);
  const props = source.slice(start, end);
  assert.ok(props.includes("kind: AppTopBarNavItemKind;"), "the kind is the web nav item kind type");
  assert.ok(props.includes("size?: number;"), "size is a plain number");
  assert.ok(props.includes("color?: string;"), "color is a plain tint string");
  for (const banned of ["icon", "Icon", "style", "className", "elements"]) {
    assert.ok(!props.includes(`${banned}:`), `no ${banned} prop — the DS chooses the glyph`);
    assert.ok(!props.includes(`${banned}?:`), `no optional ${banned} prop either`);
  }
});
