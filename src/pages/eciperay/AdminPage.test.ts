import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";

void describe("adminPageContract", () => {
  const page = readCode("src/pages/eciperay/AdminPage.tsx");
  const stories = readCode("src/pages/eciperay/AdminPage.stories.tsx");
  const barrel = readCode("package.json");

  void test("the section contract carries the host's fields (#1111)", () => {
    assert.match(page, /label: string;/);
    assert.match(page, /description: string;/);
    assert.match(page, /href: string;/);
    assert.match(page, /sections: AdminPageSection\[\];/);
    assert.ok(barrel.includes('"./pages/eciperay/AdminPage"'), "the page ships on its per-component subpath");
    assert.match(page, /AdminPageProps/);
    assert.match(page, /AdminPageSection/);
  });

  void test("section entries render as link cards, never callbacks (#248, #1111)", () => {
    assert.match(page, /<OptionCard/);
    assert.match(page, /title=\{section\.label\}/);
    assert.match(page, /description=\{section\.description\}/);
    assert.match(page, /href=\{section\.href\}/);
    assert.doesNotMatch(page, /onPress/);
  });

  void test("an empty section list renders the empty state (#1111)", () => {
    assert.match(page, /sections\.length === 0/);
    assert.match(page, /<EmptyState/);
    assert.match(page, /title="No admin sections yet\."/);
    assert.match(stories, /export const Empty/);
  });
});

void describe("adminPageAdminNav", () => {
  const page = readCode("src/pages/eciperay/AdminPage.tsx");
  const stories = readCode("src/pages/eciperay/AdminPage.stories.tsx");

  void test("the host supplies the admin nav as one data object (#1018, #1111)", () => {
    assert.match(page, /adminNav\?: AdminSectionNavData;/);
    assert.match(
      page,
      /\{adminNav \? <AdminSectionNav nav=\{adminNav\} \/> : null\}/,
      "the page renders the shared nav only when the host supplies it",
    );
    const titleAt = page.indexOf('<Text variant="title">Admin</Text>');
    const navAt = page.indexOf("<AdminSectionNav");
    const listAt = page.indexOf("sections.length === 0");
    assert.ok(
      titleAt !== -1 && navAt > titleAt && navAt < listAt,
      "the nav follows the title, ahead of the section list",
    );
  });

  void test("the stories pass the admin nav fixture and cover the states (#1111)", () => {
    assert.match(stories, /adminNav=\{adminLandingNavFixture\}/);
    assert.match(stories, /export const WithSections/);
    assert.match(stories, /export const WithoutNav/);
  });
});
