import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { readCode } from "../../../test/sourceRead.js";

void describe("adminDataQualityPageContract", () => {
  const page = readCode("src/pages/eciperay/AdminDataQualityPage.tsx");
  const stories = readCode("src/pages/eciperay/AdminDataQualityPage.stories.tsx");
  const barrel = readCode("src/pages/index.ts");

  void test("the row contract carries the host's fields (#1001)", () => {
    assert.match(page, /recipeId: string;/);
    assert.match(page, /versionId: string;/);
    assert.match(page, /ownerEmail: string;/);
    assert.match(page, /visibility: "private" \| "unlisted" \| "public";/);
    assert.match(page, /imageUrl: string \| null;/);
    assert.match(page, /provenance: AdminDataQualityProvenance \| null;/);
    assert.match(page, /warnings: AdminDataQualityWarning\[\];/);
    assert.match(page, /issues: AdminDataQualityIssueKind\[\];/);
    assert.match(barrel, /AdminDataQualityPage/);
  });

  void test("issue kinds cover missing data and warning kinds (#1001)", () => {
    for (const kind of [
      "no-image",
      "no-provenance",
      "never-linked",
      "unmentioned-ingredient",
      "missing-ingredient",
      "collective-mention",
      "needs-reword",
    ]) {
      assert.match(page, new RegExp(`"${kind}"`));
    }
  });

  void test("per-row callbacks follow the TagsPage failure contract (#374 pattern)", () => {
    assert.match(page, /export type AdminDataQualityOperationResult = unknown;/);
    assert.match(page, /onGenerateImage: \(recipeId: string\) => AdminDataQualityOperationResult;/);
    assert.match(page, /onRunLinking: \(recipeId: string\) => AdminDataQualityOperationResult;/);
    assert.match(page, /onReword: \(recipeId: string\) => AdminDataQualityOperationResult;/);
    assert.match(page, /onMakePublic: \(recipeId: string\) => AdminDataQualityOperationResult;/);
    assert.match(page, /setSucceededOperation\(operation\);/);
    assert.match(page, /severity="error"/);
  });

  void test("reword is private-only and make-public requires provenance (#831 answers)", () => {
    assert.match(page, /row\.visibility === "private" \? \(/);
    assert.match(page, /disabled=\{row\.provenance === null \|\| isRowPending\(row\)\}/);
    assert.match(page, /Set provenance first/);
  });

  void test("provenance editor covers unknown, cookbook photo, and URL validation", () => {
    assert.match(page, /"import_cookbook_photo"/);
    assert.match(page, /"unknown"/);
    assert.match(page, /"import_url"/);
    assert.match(page, /parsed\.protocol === "http:" \|\| parsed\.protocol === "https:"/);
    assert.match(page, /disabled=\{urlDetailInvalid \|\| isRowPending\(row\)\}/);
  });

  void test("editorial warnings render as host-supplied editor deep links", () => {
    assert.match(page, /editorHref\?: string/);
    assert.match(page, /<TextLink key=\{warningLabel\(warning\)\} href=\{warning\.editorHref\}>/);
  });

  void test("row actions show per-row in-flight state and disable the row (#1112)", () => {
    assert.match(page, /pendingOperation/);
    assert.match(page, /setPendingOperation\(\{ recipeId, operation \}\);/);
    assert.match(page, /isRowPending/);
    assert.match(page, /disabled=\{isRowPending\(row\)\}/);
    assert.match(page, /"Generating…"/);
    assert.match(page, /"Linking…"/);
    assert.match(page, /inFlightLabels\.generateImage/);
    assert.match(page, /inFlightLabels\.runLinking/);
    assert.match(stories, /export const InFlight/);
    assert.match(stories, /initialPendingOperation=\{\{ recipeId: "recipe-1", operation: "generateImage" \}\}/);
  });

  void test("a successful operation shows a dismissible success alert (#1112)", () => {
    assert.match(page, /succeededOperation/);
    assert.match(page, /severity="success"/);
    assert.match(page, /successMessages\[succeededOperation\]/);
    assert.match(page, /setSucceededOperation\(null\);/);
    assert.match(stories, /export const Succeeded/);
    assert.match(stories, /initialSucceededOperation="generateImage"/);
  });

  void test("filter/group, skeleton, and empty states are present", () => {
    assert.match(page, /label="Filter by issue"/);
    assert.match(page, /visibleKinds\.map/);
    assert.match(page, /LOADING_ROW_KEYS/);
    assert.match(page, /<EmptyState/);
    assert.match(page, /title="No recipes need attention\."/);
    assert.match(stories, /export const WithRows/);
    assert.match(stories, /export const Loading/);
    assert.match(stories, /export const Empty/);
    assert.match(stories, /export const FailingActions/);
    assert.match(stories, /initialFailedOperation="generateImage"/);
  });
});

void describe("adminDataQualityPageAdminNav", () => {
  const page = readCode("src/pages/eciperay/AdminDataQualityPage.tsx");
  const stories = readCode("src/pages/eciperay/AdminDataQualityPage.stories.tsx");

  void test("the host supplies the admin nav as one data object (#1018)", () => {
    assert.match(page, /adminNav\?: AdminSectionNavData;/);
    assert.match(
      page,
      /\{adminNav \? <AdminSectionNav nav=\{adminNav\} \/> : null\}/,
      "the page renders the shared nav only when the host supplies it",
    );
    const titleAt = page.indexOf('<Text variant="title">Data quality</Text>');
    const navAt = page.indexOf("<AdminSectionNav");
    const filterAt = page.indexOf('label="Filter by issue"');
    assert.ok(
      titleAt !== -1 && navAt > titleAt && navAt < filterAt,
      "the nav follows the title, ahead of the filter",
    );
  });

  void test("the stories pass the admin nav fixture (#1018)", () => {
    assert.match(stories, /adminNav=\{adminDataQualityNavFixture\}/);
  });
});
