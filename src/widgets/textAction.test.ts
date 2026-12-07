/* eslint-disable test-colocation/exact-base-name -- removal contract test: it pins the removal of TextAction and the DS Button ghost treatment that now carries its contract, so no single sibling module is its subject; colocated in src/widgets with the Button it covers per Stephen's 2026-12-05 ruling on PR #1059 — aggregate tests live beside the subjects they cover, not in a shared test/ bucket */
/**
 * Contract test for spudly/design-system#464: TextAction is
 * removed outright (no deprecation shim — Stephen's ruling).
 * The #229 contract it carried — small inline press actions
 * must be keyboard-operable on web, focusable, and suppress
 * activation while disabled — is now carried by the DS Button
 * in its ghost treatment, which renders a real <button> on
 * web (native keyboard activation and disabled semantics) and
 * a pressable on native.
 *
 * Converted from source scans to runtime checks in #981:
 * TextAction's removal is asserted on the built module and its
 * declaration surface (a built-artifact read), and Button —
 * the component that inherited the contract — is asserted
 * present on the same surface.
 *
 * Deleted: the file/stories absence checks (file-absence
 * checks — the built-export absence is the runtime
 * equivalent) and every former-call-site source scan
 * (CommentItem's, TagsPage's, TextActionCardRow's,
 * ChangedListBanner's, RevertAction's, and AiSessionPage's
 * ghost-Button composition). Those pages and views compose
 * inside their own voice/provider contexts, so their rendered
 * composition is not runtime-observable from the built widgets
 * module in this harness; the ghost Button's own keyboard and
 * disabled semantics are pinned by Button's own tests.
 *
 * Pin-form note (#1010): Button's presence is not pinned
 * as `typeof === "function"` — its built declaration is a
 * React ForwardRefExoticComponent, which is an object at
 * runtime (the same form Dropdown's test accepts for
 * DropdownButton). The pin accepts function-or-object and
 * requires non-null. The TextAction-absence pins on the
 * declaration surface are word-boundary matches, not raw
 * substrings: the barrel legitimately exports the
 * surviving TextActionCardRow, whose name contains
 * "TextAction" as a substring — the deleted component's
 * exact name (and TextActionProps) must still be absent.
 */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { loadInternalDist } from "../../test/internalDist.js";

void test("TextAction is deleted: no export on the built module or its type surface (#464)", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  assert.equal(dist.TextAction, undefined, "TextAction must not survive as a built export");
  assert.ok(
    dist.Button !== null &&
      dist.Button !== undefined &&
      ["function", "object"].includes(typeof dist.Button),
    "Button — the component that inherited the #229 contract — must be exported",
  );
  // The built declaration surface (a dist artifact, not source).
  const types = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), "../..", "dist", "widgets", "index.d.ts"),
    "utf8",
  );
  // Word-boundary pins: TextActionCardRow is a surviving,
  // different component whose name contains this substring.
  assert.ok(!/\bTextAction\b/.test(types), "the built type surface must not export TextAction");
  assert.ok(!/\bTextActionProps\b/.test(types), "TextActionProps must not be exported");
});
