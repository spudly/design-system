/**
 * Contract tests for the shared nav-item type → glyph map
 * (#1079, extended in #1110 and #1181): the ONE map every DS
 * nav surface resolves a nav item's glyph through — the
 * AppTopBar web nav, the AppShellPage bottom tab bar, and
 * TabbedShellPage's tabs.
 *
 * The contracts pinned here:
 * 1. Every nav-item type maps to a glyph, and each type maps
 *    to the icon of the same semantic name — `admin` (#1110)
 *    maps to the "admin" shield glyph, and the pre-existing
 *    types' glyphs are unchanged. The one exception is `find`
 *    (#1181): the Emindray search section is named `find` so
 *    it cannot collide with header search, and it maps to
 *    the "search" glyph.
 * 2. The Emindray sections (#1181) — `verses`, `find`,
 *    `review`, `settings` — are first-class types with DS
 *    glyphs, so Emindray tabs no longer render label-only.
 * 3. Resolution: an item's explicit `type` wins; with no
 *    `type`, the legacy #880 id lookup is the fallback (an id
 *    equal to a type renders that type's glyph, `admin` and
 *    the #1181 types included); an item with neither renders
 *    label-only (undefined).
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
  find: "search",
  home: "home",
  meals: "meals",
  profile: "profile",
  recipes: "recipes",
  review: "review",
  settings: "settings",
  shared: "shared",
  tags: "tags",
  verses: "verses",
};

void test("every nav-item type maps to its icon, admin (#1110) and the Emindray types (#1181) included", async () => {
  const { navItemIconsByType } = await loadNavModule();
  assert.deepEqual(
    { ...navItemIconsByType },
    EXPECTED,
    "the type → glyph map is exactly the thirteen types, each to its icon (find → search)",
  );
});

void test("the Emindray types resolve to their DS glyphs (#1181)", async () => {
  const { navItemIconFor } = await loadNavModule();
  assert.equal(navItemIconFor({ id: "my-verses", type: "verses" }), "verses");
  assert.equal(navItemIconFor({ id: "lookup", type: "find" }), "search");
  assert.equal(navItemIconFor({ id: "due", type: "review" }), "review");
  assert.equal(navItemIconFor({ id: "prefs", type: "settings" }), "settings");
});

void test("an explicit admin type resolves to the admin glyph", async () => {
  const { navItemIconFor } = await loadNavModule();
  assert.equal(navItemIconFor({ id: "administration", type: "admin" }), "admin");
});

void test("the legacy id fallback resolves known ids, and unknown items stay label-only", async () => {
  const { navItemIconFor } = await loadNavModule();
  assert.equal(navItemIconFor({ id: "admin" }), "admin", "the #880 id lookup covers admin");
  assert.equal(navItemIconFor({ id: "home" }), "home", "the #880 id lookup still covers home");
  assert.equal(
    navItemIconFor({ id: "settings" }),
    "settings",
    "the #880 id lookup covers settings since #1181",
  );
  assert.equal(
    navItemIconFor({ id: "verses" }),
    "verses",
    "the #880 id lookup covers verses since #1181",
  );
  assert.equal(navItemIconFor({ id: "mystery" }), undefined, "no type and no known id — label-only");
});
