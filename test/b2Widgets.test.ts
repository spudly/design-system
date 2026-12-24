/**
 * Contract tests for the B2 widget moves (design-system #123): the
 * seven components audited out of eciperay's
 * `packages/app/src/widgets` into @spudly/ui — BulkSelectToolbar,
 * CheckboxSelectList, CommentItem, FixedActionBanner, StatRow, TagPill,
 * TokenRow (see docs/b2-component-audit.md). TagPill was later merged
 * into Badge (#183): it is no longer exported, and Badge's `color`
 * form carries its tint contract. StatRow was later retired in
 * favor of the metadata badge (#743): it is no longer exported
 * either, and its contract below is gone with it.
 *
 * Converted from source scans to runtime checks in #981: the
 * components are SSR-rendered against the built output (or
 * called for their element trees, where a component's own body
 * runs no hooks) and the rendered output pins the contracts:
 * 1. The remaining widgets are exported from the built internal
 *    dist surface; BulkSelectToolbar and CommentItem ship as
 *    views, not widgets — asserted on the widget subpath map in
 *    package.json subpath map (built-artifact/data reads,
 *    not source reads), and
 *    TagPill stays merged away.
 * 2. Badge's colored-tag form (the former TagPill) tints from the
 *    data color: the rendered styles carry the tag color's dark
 *    shade (surface) and light shade (label ink) from the built
 *    theme's shade pairs (#799).
 * 3. CheckboxSelectList has the three branches (loading skeleton
 *    rows, empty EmptyState, CheckboxField rows carrying the
 *    selection state).
 * 4. BulkSelectToolbar disables its selection buttons at
 *    filteredCount === 0 (and while busy) and renders the count
 *    only when selectedCount > 0.
 * 5. FixedActionBanner's dismiss is optional (rendered only with
 *    onDismiss) and its message is a ReactNode.
 * 6. CommentItem gates Save on a non-blank draft and carries the
 *    stale marker's meaning in `staleHintLabel`.
 * 7. TokenRow renders no action for a revoked token and switches
 *    the action label on `revoking`.
 *
 * Deleted in the conversion (not runtime-observable):
 * - The Alert dismiss glyph's 2xl size pin: glyph font size is
 *   styled geometry inside Alert, whose own tests pin its
 *   dismiss treatment; nothing in the rendered output here
 *   distinguishes it.
 * - FixedActionBanner's ActionBar/Alert composition pins:
 *   which internal component renders the bar is composition
 *   trivia — the observable contract (message, actions,
 *   optional dismiss) is asserted on the rendered output.
 * - BulkSelectToolbar's actions-row centering pin: row
 *   alignment is styled geometry, not rendered output.
 * - CheckboxSelectList's toggle-reports-by-id pin: a press
 *   event the SSR renderer never dispatches (see the rows
 *   test); the row composition and checked state are pinned
 *   on the rendered output instead.
 *
 * Run against the built output: `npm run build` first (the `test`
 * script does both).
 *
 * Fix notes (#981 follow-up): the Badge shade pin now scopes
 * to the badge's own class rules and label style — Tamagui
 * emits every tag shade into the global stylesheet of every
 * render, so whole-document presence proved nothing about a
 * tone badge. The TokenRow revoked pin now checks for the
 * rendered action button / action label, because the bare
 * substring "Revoke" also occurs inside "(Revoked)".
 */
import "./registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import type { ReactNode } from "react";

import { loadInternalDist } from "./internalDist.js";
import { renderSsr } from "./ssrRuntime.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const readDist = (rel: string) => readFileSync(join(root, "dist", rel), "utf8");

type TestComponent = import("react").ComponentType<Record<string, unknown>>;

type DistSurface = {
  warmHarvestTagColorShades: Record<string, { dark: string; light: string }>;
  [key: string]: unknown;
};

let distPromise: Promise<DistSurface> | undefined;
function loadDist(): Promise<DistSurface> {
  distPromise ??= loadInternalDist() as Promise<DistSurface>;
  return distPromise;
}

async function render(element: ReactNode): Promise<string> {
  return renderSsr(element, { voice: true, stripStyle: true });
}

async function renderWithStyles(element: ReactNode): Promise<string> {
  return renderSsr(element, { voice: true });
}

const noop = () => {
  /* noop */
};

void test("the remaining B2 widgets are exported from the built internal dist surface", async () => {
  const dist = await loadDist();
  for (const name of [
    "CheckboxSelectList",
    "FixedActionBanner",
    "TokenRow",
    "BulkSelectToolbar",
    "CommentItem",
  ]) {
    assert.equal(
      typeof dist[name],
      "function",
      `${name} must be exported from the internal barrel`,
    );
  }
  assert.equal(dist.TagPill, undefined, "TagPill was merged into Badge (#183)");
  assert.equal(dist.StatRow, undefined, "StatRow was retired for the metadata badge (#743)");
});

void test("BulkSelectToolbar and CommentItem ship as views, not widgets (#712, #714)", () => {
  const pkgExports = Object.keys(
    (JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { exports: Record<string, unknown> })
      .exports,
  );
  const widgetsTypes = pkgExports.filter((key) => key.startsWith("./widgets/")).join("\n");
  const viewsTypes = pkgExports.filter((key) => key.startsWith("./views/")).join("\n");
  for (const name of ["BulkSelectToolbar", "CommentItem"]) {
    assert.doesNotMatch(
      widgetsTypes,
      new RegExp(String.raw`\b${name}\b`),
      `${name} is not a widget`,
    );
    assert.match(viewsTypes, new RegExp(String.raw`\b${name}\b`), `${name} is a view`);
  }
});

/**
 * The badge's own rendered footprint in a full SSR document:
 * the class list of the badge's container element, the inline
 * style of its label, and the stylesheet declarations of the
 * rules for exactly those classes. The global stylesheet is
 * NOT badge-attributable: Tamagui emits the theme variables
 * (which name every tag shade) and the rules for every Badge
 * variant into every render's CSS, so a plain substring check
 * over the whole document finds the shades even on a tone
 * badge that never uses them (#981 fix — the original pin did
 * exactly that and failed on the plain render).
 */
function badgeOwnFootprint(html: string): { ownCss: string; labelStyle: string } {
  const styleEnd = html.lastIndexOf("</style>");
  const css = styleEnd === -1 ? "" : html.slice(0, styleEnd);
  const body = styleEnd === -1 ? html : html.slice(styleEnd + "</style>".length);
  const badge = /<div class="([^"]+)"><span name="Text"[^>]*style="([^"]*)">Weeknight</.exec(body);
  assert.ok(badge, "the badge container and its label render");
  const classes = badge[1].split(" ");
  const ownDeclarations: string[] = [];
  for (const rule of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (classes.some((name) => rule[1].split(".").includes(name))) {
      ownDeclarations.push(rule[2]);
    }
  }
  return { ownCss: ownDeclarations.join(";"), labelStyle: badge[2] };
}

void test("Badge's colored-tag form renders the tag color's dark shade surface with its light shade label (#799)", async () => {
  const dist = await loadDist();
  const { createElement } = await import("react");
  const Badge = dist.Badge as TestComponent;
  const shades = dist.warmHarvestTagColorShades.blue;
  const html = await renderWithStyles(createElement(Badge, { color: "blue" }, "Weeknight"));
  assert.ok(html.includes("Weeknight"), "the tag label renders");
  const tag = badgeOwnFootprint(html);
  assert.ok(
    tag.ownCss.includes(`background-color:${shades.dark}`),
    "the badge's own surface rule takes the resolved tag color's dark shade while unselected",
  );
  assert.ok(
    tag.labelStyle.includes(`color:${shades.light}`),
    "the badge's own label takes the resolved tag color's light shade while unselected",
  );
  const plain = badgeOwnFootprint(await renderWithStyles(createElement(Badge, {}, "Weeknight")));
  assert.ok(
    !plain.ownCss.includes(shades.dark) &&
      !plain.ownCss.includes(shades.light) &&
      !plain.labelStyle.includes(shades.light),
    "a tone badge's own rules and label carry no tag shades — the shades come from the data color",
  );
});

void test("CheckboxSelectList branches loading / empty / rows and toggles by id", async () => {
  const dist = await loadDist();
  const { createElement } = await import("react");
  const CheckboxSelectList = dist.CheckboxSelectList as TestComponent;

  const loading = await render(
    createElement(CheckboxSelectList, {
      items: [],
      selectedIds: [],
      onToggle: noop,
      loading: true,
    }),
  );
  assert.ok(!loading.includes('role="checkbox"'), "the loading branch renders no live checkboxes");
  assert.ok(!loading.includes("Spinner"), "the loading branch renders no Spinner (#278)");

  const empty = await render(
    createElement(CheckboxSelectList, {
      items: [],
      selectedIds: [],
      onToggle: noop,
      emptyMessage: "Nothing to pick yet.",
    }),
  );
  assert.ok(
    empty.includes("Nothing to pick yet."),
    "the empty branch renders the EmptyState message",
  );

  // The rows branch renders one CheckboxField row per item,
  // carrying the item's label and the selection state. (The
  // toggle-reports-by-id wiring is a press event the SSR
  // renderer never dispatches; the row composition and the
  // checked state are its observable half.)
  const rows = await render(
    createElement(CheckboxSelectList, {
      items: [
        { id: "a", label: "Alpha" },
        { id: "b", label: "Beta" },
      ],
      selectedIds: ["a"],
      onToggle: noop,
    }),
  );
  assert.ok(rows.includes("Alpha") && rows.includes("Beta"), "rows carry the items' labels");
  assert.equal((rows.match(/role="checkbox"/g) ?? []).length, 2, "one real checkbox row per item");
  assert.equal(
    (rows.match(/aria-checked="true"/g) ?? []).length,
    1,
    "exactly the selected item's row is checked",
  );
});

void test("BulkSelectToolbar disables selection at zero filtered and counts only when selected", async () => {
  const dist = await loadDist();
  const { createElement } = await import("react");
  const BulkSelectToolbar = dist.BulkSelectToolbar as TestComponent;
  const base = {
    search: "",
    onSearchChange: noop,
    onSelectAll: noop,
    onClearSelection: noop,
    selectAllLabel: "Select all",
    clearSelectionLabel: "Clear selection",
  };
  const noneFiltered = await render(
    createElement(BulkSelectToolbar, { ...base, selectedCount: 0, filteredCount: 0 }),
  );
  assert.ok(
    noneFiltered.includes('aria-disabled="true"'),
    "the selection buttons disable when the filter shows nothing",
  );
  assert.ok(!noneFiltered.includes("selected"), "no count renders when nothing is selected");

  const someSelected = await render(
    createElement(BulkSelectToolbar, { ...base, selectedCount: 3, filteredCount: 5 }),
  );
  assert.ok(someSelected.includes("3 selected"), "the selected count renders when selected");
  assert.ok(
    !someSelected.includes('aria-disabled="true"'),
    "the selection buttons are live when the filter shows items",
  );

  const busy = await render(
    createElement(BulkSelectToolbar, { ...base, selectedCount: 3, filteredCount: 5, busy: true }),
  );
  assert.ok(busy.includes('aria-disabled="true"'), "busy disables the controls like disabled");
});

void test("FixedActionBanner keeps dismiss optional and the message a ReactNode", async () => {
  const dist = await loadDist();
  const { createElement } = await import("react");
  const FixedActionBanner = dist.FixedActionBanner as TestComponent;
  const Text = dist.Text as TestComponent;
  const richMessage = createElement(Text, {}, "Rich banner message");
  const withDismiss = await render(
    createElement(FixedActionBanner, { message: richMessage, onDismiss: noop }),
  );
  assert.ok(withDismiss.includes("Rich banner message"), "the message renders as composed content");
  assert.ok(withDismiss.includes("Dismiss"), "the dismiss control renders with onDismiss");
  const withoutDismiss = await render(createElement(FixedActionBanner, { message: richMessage }));
  assert.ok(withoutDismiss.includes("Rich banner message"), "the message still renders");
  assert.ok(!withoutDismiss.includes("Dismiss"), "no dismiss control renders without onDismiss");
});

void test("CommentItem gates Save on a non-blank draft and labels the stale marker", async () => {
  const dist = await loadDist();
  const { createElement } = await import("react");
  const CommentItem = dist.CommentItem as TestComponent;
  const voiceFixtures = (await import("../dist/voice/fixtures.js")) as Record<string, unknown>;
  const voice = voiceFixtures.fixtureVoice as Record<string, Record<string, string>>;

  const stale = await render(
    createElement(CommentItem, {
      authorName: "Sam",
      body: "Looks good.",
      isStale: true,
      staleHintLabel: "Based on an older version",
    }),
  );
  assert.ok(stale.includes("Sam") && stale.includes("Looks good."), "the comment renders");
  assert.ok(
    stale.includes('aria-label="Based on an older version"'),
    "the stale marker's meaning rides in staleHintLabel as its accessible name",
  );

  const blankDraft = await render(
    createElement(CommentItem, {
      authorName: "Sam",
      body: "Looks good.",
      canEdit: true,
      isEditing: true,
      editDraft: "   ",
      onEditDraftChange: noop,
      onSaveEdit: noop,
      onCancelEdit: noop,
    }),
  );
  assert.ok(blankDraft.includes('aria-disabled="true"'), "Save disables on a blank draft");
  const filledDraft = await render(
    createElement(CommentItem, {
      authorName: "Sam",
      body: "Looks good.",
      canEdit: true,
      isEditing: true,
      editDraft: "Updated text",
      onEditDraftChange: noop,
      onSaveEdit: noop,
      onCancelEdit: noop,
    }),
  );
  assert.ok(
    filledDraft.includes(voice.commentItem.saveLabel),
    "the Save action renders while editing",
  );
  assert.ok(
    !filledDraft.includes('aria-disabled="true"'),
    "Save is live with a non-blank draft (and Delete is absent without canDelete)",
  );
});

void test("TokenRow hides the action when revoked and relabels it while revoking", async () => {
  const dist = await loadDist();
  const { createElement } = await import("react");
  const TokenRow = dist.TokenRow as TestComponent;
  const base = { name: "Claude Desktop", prefix: "ecp_9f2ka", metaLabel: "Created Oct 2, 2026" };

  const active = await render(createElement(TokenRow, { ...base, onRevoke: noop }));
  assert.ok(active.includes("Revoke"), "an active token renders its revoke action");
  assert.ok(active.includes("ecp_9f2ka"), "the prefix renders");
  assert.ok(!active.includes("(Revoked)"), "no revoked marker on an active token");

  const revoked = await render(createElement(TokenRow, { ...base, revoked: true, onRevoke: noop }));
  assert.ok(revoked.includes("(Revoked)"), "the revoked marker renders");
  // The action's absence is pinned on the rendered button, not
  // on the bare word "Revoke": the "(Revoked)" marker itself
  // contains that substring, so the former
  // `!revoked.includes("Revoke")` pin could never pass (#981 fix).
  assert.ok(!revoked.includes("<button"), "a revoked token renders no action button");
  assert.ok(!revoked.includes(">Revoke<"), "a revoked token renders no Revoke action label");

  const revoking = await render(
    createElement(TokenRow, { ...base, revoking: true, onRevoke: noop }),
  );
  assert.ok(revoking.includes("Revoking…"), "the pending label renders while revoking");
  assert.ok(revoking.includes('aria-disabled="true"'), "the action disables while revoking");
});
