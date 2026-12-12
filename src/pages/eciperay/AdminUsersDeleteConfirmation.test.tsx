/**
 * Tests for AdminUsersDeleteConfirmation (#1032 tranche 9):
 * the AdminUsersPage delete confirmation dialog (#1177).
 *
 * The component calls hooks (the typed-email field state and
 * its per-candidate reset effect), so it cannot be invoked
 * directly, and its dialog content portals when open — it
 * does not SSR-render (the ConfirmActionView precedent). The
 * runtime pins are therefore the export and the closed state
 * (no candidate renders nothing at all); the open state's
 * wiring — templated title/body, the exact-email gate, the
 * press-and-hold confirm — is pinned in source, where SSR
 * cannot observe it.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import { loadPageRuntime } from "../../../test/pageRuntime.js";
import { readCode } from "../../../test/sourceRead.js";

const code = readCode("src/pages/eciperay/AdminUsersDeleteConfirmation.tsx");

function loadRuntime(): Promise<Record<string, unknown>> {
  return loadPageRuntime(async () => {
    const pageModule = (await import(
      "../../../dist/pages/eciperay/AdminUsersDeleteConfirmation.js"
    )) as Record<string, unknown>;
    const copyModule = (await import("../../../dist/pages/eciperay/AdminUsersCopy.js")) as Record<
      string,
      unknown
    >;
    return {
      AdminUsersDeleteConfirmation: pageModule.AdminUsersDeleteConfirmation,
      adminUsersPageCopyDefaults: copyModule.adminUsersPageCopyDefaults,
    };
  });
}

type ConfirmationComponent = (props: Record<string, unknown>) => unknown;

const candidate = {
  id: "user-2",
  email: "melody@example.com",
  displayName: "Melody Sorensen",
  isAdmin: false,
  isQa: true,
};

function stubDeletion(candidateValue: unknown): Record<string, unknown> {
  return {
    deleteCandidate: candidateValue,
    isDeletePending: () => false,
    openDeleteConfirmation: () => undefined,
    closeDeleteConfirmation: () => undefined,
    confirmDelete: () => undefined,
    deleteToastTitle: null,
    clearDeleteToast: () => undefined,
  };
}

void test("AdminUsersDeleteConfirmation is exported from the built module", async () => {
  const runtime = await loadRuntime();
  assert.equal(typeof runtime.AdminUsersDeleteConfirmation, "function");
});

void test("with no candidate the confirmation renders nothing", async () => {
  const runtime = await loadRuntime();
  const Confirmation = runtime.AdminUsersDeleteConfirmation as ConfirmationComponent;
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const html = await renderToHtml(
    React.createElement(Confirmation, {
      copy: runtime.adminUsersPageCopyDefaults,
      deletion: stubDeletion(undefined),
    }),
  );
  assert.ok(!html.includes("Delete"), "no dialog, field, or hint renders while closed");
  assert.ok(!html.includes("melody@example.com"), "no candidate data leaks into the closed render");
});

void test("the dialog names the candidate through the copy templates (source)", () => {
  assert.match(
    code,
    /title=\{adminUsersFillUserTemplate\(copy\.deleteConfirmTitle, candidate\)\}/,
    "the title fills {user} in the confirm-title template",
  );
  assert.match(
    code,
    /description=\{adminUsersFillUserTemplate\(copy\.deleteConfirmBody, candidate\)\}/,
    "the body fills {user} in the confirm-body template",
  );
  assert.match(
    code,
    /label=\{adminUsersFillEmailTemplate\(copy\.deleteEmailLabel, candidate\)\}/,
    "the type-to-confirm label fills {email} from the candidate",
  );
  assert.match(code, /placeholder=\{candidate\.email\}/, "the field's placeholder is the email to type");
});

void test("the confirm stays disabled until the typed email matches exactly after trim + case folding (source)", () => {
  assert.match(
    code,
    /typedEmail\.trim\(\)\.toLowerCase\(\) === candidate\.email\.trim\(\)\.toLowerCase\(\)/,
    "the gate is an exact match modulo surrounding whitespace and case",
  );
  assert.match(code, /confirmDisabled=\{!emailMatches\}/, "the gate drives the confirm's disabled state");
  assert.match(
    code,
    /useEffect\(\(\) => \{\s*setTypedEmail\(initialEmail\);\s*\}, \[candidate\?\.id, initialEmail\]\);/,
    "a fresh candidate resets the field — a previous account's email never pre-satisfies the gate",
  );
});

void test("the confirm is press-and-hold, pending-aware, and closing reports through the controller (source)", () => {
  assert.match(
    code,
    /confirmHoldDurationMs=\{PRESS_AND_HOLD_DEFAULT_DURATION_MS\}/,
    "the confirm requires the shared press-and-hold duration — an ordinary press never deletes",
  );
  assert.match(code, /pending=\{deletion\.isDeletePending\(candidate\)\}/);
  assert.match(code, /confirmPendingLabel=\{copy\.deletePendingLabel\}/);
  assert.match(code, /onConfirm=\{deletion\.confirmDelete\}/, "a completed hold confirms through the controller");
  assert.match(
    code,
    /if \(!open\) deletion\.closeDeleteConfirmation\(\);/,
    "dismissing the dialog closes the confirmation through the controller",
  );
  assert.match(code, /autoComplete="off"/, "the email field opts out of autocomplete");
  assert.match(code, /autoCapitalize="none"/, "and out of auto-capitalization, so typing matches the address");
  assert.match(
    code,
    /<Text variant="hint">\{copy\.deleteHoldHint\}<\/Text>/,
    "the hold hint renders under the field",
  );
});
