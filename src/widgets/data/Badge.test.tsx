/**
 * Contract tests for Badge: the status pill, its selectable
 * (toggle) form, its removable (chip) form, and its colored-tag
 * form (the former TagPill, #183).
 *
 * Converted from source scans to runtime checks in #981: the
 * forms' contracts are asserted on the SSR output (button role,
 * aria-pressed / aria-disabled, tab order, the × control and its
 * accessible name) and on the built exports (Badge present,
 * TagPill gone — from the built module and its declaration
 * surface, a built-artifact read).
 *
 * Deleted: the source-literal pins with no runtime-observable
 * equivalent in this harness — the 1px border and its
 * tone/tag-shade border-color computation (#174, #799; the
 * border is a styled prop compiled to atomic CSS, not
 * observable as a value from rendered output), the selectable
 * form's keyboard-handler wiring (Enter/Space, held-key repeat
 * suppression, the disabled guard inside the handler — event
 * wiring the SSR renderer never fires; its observable surface —
 * role, pressed state, focusability — is pinned below), the
 * selected treatment's primary-fill / on-primary-ink literals
 * (styled-component treatment, not observable from rendered
 * output), the removable form's handler-wiring literals (the
 * ×'s observable surface — button role, name, disabled state,
 * tab order — is pinned below), the tag form's shade-resolver
 * wiring and label typography literals (the resolver itself is
 * pinned by src/themes/tagColors.test.ts; the strict
 * TagColorName typing is enforced by the TypeScript build, not
 * a test), and the source-tree walk for TagPill imports
 * (file-tree scans; the built-export absence below is the
 * runtime equivalent).
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import type { ReactNode } from "react";

import "../../../test/registerSvgStub.js";
import { loadInternalDist } from "../../../test/internalDist.js";
import {
  loadSsrComponentRuntime,
  renderSsr,
  type SsrComponentRuntime,
} from "../../../test/ssrRuntime.js";

// Runtime imports are lazy (inside the SSR tests) so the
// export checks above still run and report when the build
// output is missing or broken.
type TestComponent = (props: Record<string, unknown>) => ReactNode;
type TestRuntime = SsrComponentRuntime<{
  Badge: TestComponent;
}>;

let runtimePromise: Promise<TestRuntime> | undefined;
function loadRuntime(): Promise<TestRuntime> {
  runtimePromise ??= loadSsrComponentRuntime((dist) => ({
    Badge: dist.Badge as TestComponent,
  }));
  return runtimePromise;
}
async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { stripStyle: true });
}

void describe("badgeSelectable", () => {
  void test("SSR: a selectable Badge renders the button role with aria-pressed tracking selected", async () => {
    const { Badge } = await loadRuntime();
    const selectedHtml = await renderToHtml(
      <Badge selected={true} onPress={() => null}>
        Weeknight
      </Badge>,
    );
    assert.match(selectedHtml, /role="button"/, "a selectable badge takes the button role");
    assert.match(selectedHtml, /aria-pressed="true"/, "a selected badge announces pressed");
    assert.match(selectedHtml, /tabindex="0"/, "a selectable badge is keyboard-focusable");
    const unselectedHtml = await renderToHtml(
      <Badge selected={false} onPress={() => null}>
        Weeknight
      </Badge>,
    );
    assert.match(
      unselectedHtml,
      /aria-pressed="false"/,
      "an unselected badge announces not pressed",
    );
  });
  void test("SSR: a disabled selectable Badge announces its state and leaves the tab order", async () => {
    const { Badge } = await loadRuntime();
    const html = await renderToHtml(
      <Badge selected={true} disabled={true} onPress={() => null}>
        Weeknight
      </Badge>,
    );
    assert.match(html, /aria-pressed="true"/, "a disabled badge still announces its toggle state");
    assert.match(html, /aria-disabled="true"/, "a disabled badge announces disabled");
    assert.match(html, /tabindex="-1"/, "a disabled badge is out of the tab order");
  });
  void test("SSR: a selectable Badge renders its accessibilityLabel as aria-label, never a leaked RN attribute (#237, #1067)", async () => {
    const { Badge } = await loadRuntime();
    const html = await renderToHtml(
      <Badge
        accessibilityLabel="Servings and scale, currently 4 servings"
        onPress={() => null}
      >
        4 servings
      </Badge>,
    );
    assert.ok(
      html.includes('aria-label="Servings and scale, currently 4 servings"'),
      "the caller's label renders as the badge's aria-label on web",
    );
    assert.ok(
      !html.toLowerCase().includes("accessibilitylabel"),
      "no raw accessibilityLabel attribute leaks to the DOM",
    );
  });
  void test("SSR: a display-only Badge renders no button role and no pressed state", async () => {
    const { Badge } = await loadRuntime();
    const html = await renderToHtml(<Badge tone="info">Syncing</Badge>);
    assert.ok(!html.includes("aria-pressed"), "a display-only badge carries no pressed state");
    assert.ok(!html.includes('role="button"'), "a display-only badge carries no button role");
  });
});
void describe("badgeRemovable", () => {
  void test("SSR: a removable Badge renders the label as text and the × as a named button", async () => {
    const { Badge } = await loadRuntime();
    const html = await renderToHtml(<Badge onRemove={() => null}>Weeknight</Badge>);
    assert.ok(html.includes("Weeknight"), "the chip label renders");
    assert.ok(html.includes("×"), "the × control renders");
    assert.match(html, /role="button"/, "the × takes the button role");
    assert.ok(
      html.includes('aria-label="Remove Weeknight"'),
      "the × button's accessible name defaults to Remove <label>",
    );
    assert.ok(!html.includes("aria-pressed"), "the removable form announces no pressed state");
    const named = await renderToHtml(
      <Badge onRemove={() => null} removeAccessibilityLabel="Remove Weeknight tag">
        Weeknight
      </Badge>,
    );
    assert.ok(
      named.includes('aria-label="Remove Weeknight tag"'),
      "an explicit removeAccessibilityLabel wins over the default",
    );
  });
  void test("SSR: a disabled removable Badge announces disabled and leaves the tab order", async () => {
    const { Badge } = await loadRuntime();
    const html = await renderToHtml(
      <Badge disabled onRemove={() => null}>
        Weeknight
      </Badge>,
    );
    assert.match(html, /aria-disabled="true"/, "a disabled chip's × announces disabled");
    assert.match(html, /tabindex="-1"/, "a disabled chip's × is out of the tab order");
  });
  void test("SSR: a display-only Badge renders no × control", async () => {
    const { Badge } = await loadRuntime();
    const html = await renderToHtml(<Badge tone="info">Syncing</Badge>);
    assert.ok(!html.includes("×"), "a display-only badge carries no remove control");
  });
});
void describe("badgeTagForm", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  void test("Badge is exported and TagPill is gone (#183)", () => {
    assert.equal(typeof dist.Badge, "function", "Badge must be exported");
    assert.equal(dist.TagPill, undefined, "TagPill must not be exported");
    // The built declaration surface (a dist artifact, not
    // source) must not re-export the retired component either.
    const types = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "../../..", "dist", "widgets", "data", "Badge.d.ts"),
      "utf8",
    );
    // The built module's doc comments legitimately recount the
    // TagPill history, so the pin is on its export surface, not
    // on the name appearing anywhere in the file.
    assert.ok(
      !/export[^\n]*\bTagPill\b/.test(types),
      "TagPill must not be exported from the built Badge module",
    );
  });
  void test("SSR: the colored-tag form renders its label through the shared shade resolver (#799)", async () => {
    const { Badge } = await loadRuntime();
    const html = await renderToHtml(<Badge color="blue">Weeknight</Badge>);
    assert.ok(html.includes("Weeknight"), "the tag label renders in the color form");
    assert.ok(!html.includes("aria-pressed"), "a display-only tag announces no pressed state");
    assert.ok(!html.includes("×"), "a display-only tag carries no remove control");
  });
  void test("SSR: a tone Badge renders its label as a status pill", async () => {
    const { Badge } = await loadRuntime();
    const html = await renderToHtml(<Badge tone="success">Saved</Badge>);
    assert.ok(html.includes("Saved"), "the status label renders");
  });
});
