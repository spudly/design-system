/**
 * Contract tests for the shared nav-item type → glyph map
 * (#1079, extended in #1110): the ONE map every DS nav surface
 * resolves a nav item's glyph through — the AppTopBar web nav,
 * the AppShellPage bottom tab bar, and TabbedShellPage's tabs.
 *
 * The contracts pinned here:
 * 1. Every nav-item type maps to a glyph, and each type maps to
 *    the icon of the same semantic name — `admin` (#1110) maps
 *    to the "admin" shield glyph, and the pre-existing types'
 *    glyphs are unchanged.
 * 2. Resolution: an item's explicit `type` wins; with no
 *    `type`, the legacy #880 id lookup is the fallback (an id
 *    equal to a type renders that type's glyph, `admin`
 *    included); an item with neither renders label-only
 *    (undefined).
 */
import assert from "node:assert/strict";
import { test } from "node:test";

type NavModule = {
  navItemIconsByType: Record<string, string>;
  navItemIconFor: (item: { id: string; type?: string }) => string | undefined;
};

async function loadNavModule(): Promise<NavModule> {
  return (await import("../../../dist/views/shared/tabIconsById.js")) as NavModule;
}

const EXPECTED: Record<string, string> = {
  add: "add",
  admin: "admin",
  feedback: "feedback",
  home: "home",
  meals: "meals",
  profile: "profile",
  recipes: "recipes",
  shared: "shared",
  tags: "tags",
};

void test("every nav-item type maps to the icon of the same name, admin included (#1110)", async () => {
  const { navItemIconsByType } = await loadNavModule();
  assert.deepEqual(
    { ...navItemIconsByType },
    EXPECTED,
    "the type → glyph map is exactly the nine types, each to its same-named icon",
  );
});

void test("an explicit admin type resolves to the admin glyph", async () => {
  const { navItemIconFor } = await loadNavModule();
  assert.equal(navItemIconFor({ id: "administration", type: "admin" }), "admin");
});

void test("the legacy id fallback resolves an admin id, and unknown items stay label-only", async () => {
  const { navItemIconFor } = await loadNavModule();
  assert.equal(navItemIconFor({ id: "admin" }), "admin", "the #880 id lookup covers admin");
  assert.equal(navItemIconFor({ id: "home" }), "home", "the #880 id lookup still covers home");
  assert.equal(navItemIconFor({ id: "settings" }), undefined, "no type and no known id — label-only");
});
