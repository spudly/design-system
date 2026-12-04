/**
 * Contract tests for #987: ProfilePage had a `loading`
 * prop but no load-error state, so the eciperay host
 * composed its profile load-error state itself (error
 * text + retry button in a Tamagui YStack —
 * eciperay#812's `no-page-styling` burn-down).
 *
 * The settled fix (the RecipesPage / VerseSearchPage
 * `errorMessage` convention, with the Alert action
 * pattern those pages use for retry):
 * 1. `errorMessage?: string | null` selects the state —
 *    a non-empty message renders the error state;
 *    null/absent renders none.
 * 2. `onRetry?: () => void` is the retry intent; when
 *    supplied, the error Alert carries a "Retry" action
 *    reporting it. The host passes only the message and
 *    this callback — no error UI crosses the boundary.
 * 3. The error renders as the established page-level
 *    error pattern: an error `Alert` (whose error
 *    severity carries the alert role).
 * 4. The Alert renders in place of every section view —
 *    a failed load has no section data — while the
 *    static chrome (title, Legal, Sign Out) renders as
 *    usual, as in the `loading` state (#874).
 * 5. The LoadError story pins the state for Storybook
 *    QA and the visual-regression captures.
 *
 * Source scans, like the other page contract tests: the
 * invariant is a per-file property of the source, and
 * the repo has no JS renderer for these components
 * (Chromatic screenshots in CI). Comments are stripped
 * before scanning so prose cannot satisfy the patterns.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");

function readCode(path: string) {
  return readFileSync(join(root, path), "utf8")
    .replaceAll(/\/\*[\s\S]*?\*\//g, "")
    .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
}

const page = readCode("src/pages/eciperay/ProfilePage.tsx");
const stories = readCode("src/pages/eciperay/ProfilePage.stories.tsx");

void test("the props carry the load-error message and retry intent (#987)", () => {
  assert.ok(
    page.includes("errorMessage?: string | null;"),
    "errorMessage must be an optional string-or-null prop (null/absent renders no error state)",
  );
  assert.ok(
    page.includes("onRetry?: () => void;"),
    "onRetry must be an optional bare callback — the retry intent crosses as data, not rendered UI",
  );
});

void test("the error state renders an error Alert with a Retry action (#987)", () => {
  assert.match(page, /import \{ Alert \} from "\.\.\/\.\.\/widgets\/feedback\/Alert\.js";/);
  assert.match(
    page,
    /<Alert\s+severity="error"\s+message=\{errorMessage\}/,
    "the error renders as an error Alert carrying the host's message",
  );
  assert.match(
    page,
    /actions: \[\{ label: "Retry", onPress: onRetry \}\]/,
    "the Alert's Retry action reports the host's onRetry intent",
  );
});

void test("the error state replaces the sections but keeps the static chrome (#987)", () => {
  assert.ok(page.includes("const hasLoadError = !!errorMessage;"), "the error state is derived from the message");
  for (const section of ["subscription", "nutritionGoals", "accessTokens", "showLess", "authorDisplay", "familySharing", "feedbackPreferenceSection", "transfer", "accountData"]) {
    assert.ok(
      page.includes(`!hasLoadError && ${section} ?`),
      `${section} must not render in the load-error state — a failed load has no section data`,
    );
  }
  const alertAt = page.indexOf('<Alert');
  const legalAt = page.indexOf("<LegalSection");
  assert.ok(alertAt !== -1 && legalAt > alertAt, "the Legal section (static chrome) still renders after the error Alert");
  assert.ok(page.includes("Sign Out"), "Sign Out (static chrome) still renders in the error state");
});

void test("stories cover the load-error state (#987)", () => {
  assert.match(stories, /export const LoadError: Story = \{/, "a LoadError story pins the state");
  assert.ok(stories.includes('errorMessage="Couldn\'t load your profile. Please try again."'), "the story supplies a failure message");
  assert.ok(stories.includes("onRetry="), "the story supplies the retry intent");
});
