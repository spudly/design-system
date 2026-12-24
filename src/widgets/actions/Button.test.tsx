/**
 * Contract tests for Button (#178, #235, #459, #463, #469,
 * #480): the icon slot, the ghost treatment, the web ARIA
 * translation, and the semantic prop surface.
 *
 * Converted from source scans to runtime checks in #981: the
 * contracts below are asserted on the SSR-rendered output
 * (real button element, accessible names, aria-disabled /
 * aria-selected, no leaked RN attributes) and on the built
 * surface (IconButton's absence, the built type surface's
 * icon / tone props). Deleted: the styled-geometry source
 * pins — the ghost frame's transparent/borderless treatment,
 * the ghost ink map, glyph sizes (18/20/24) and icon-only
 * boxes (44/48/56), the shared per-size heights, the
 * secondary variant's border treatment, and the danger
 * tone's fill treatment are styled-component geometry, not
 * observable from rendered output; the both-forms wiring
 * counts (ghost forwarding, frame-treatment spreads) are
 * implementation structure the rendered forms exercise
 * end-to-end; the type-level icon/accessibilityLabel shapes
 * and the Omit prop lists are enforced by the TypeScript
 * build, not a test; the src-wide deprecated-ghost-variant
 * call-site scan and the IconButton file-absence checks are
 * source-tree scans with no runtime equivalent (the built
 * surface's absence of IconButton is pinned below); the
 * consumer scans (NutritionPanel / CardRow / LogEntryCard /
 * Alert styling-prop usage) are page-composition scans,
 * pinned by those components' own tests; and the
 * platformAccessibilityProps / Text / BlankWord / NumberStepper
 * source pins are superseded by the SSR tests below, which
 * assert the translator's rendered output through Button and
 * BlankWord directly.
 *
 * Pin-form note (#1010): the icon-prop pin below is scoped
 * to the ButtonProps declaration slice (ButtonOwnProps
 * through ButtonProps). The whole-file form matched
 * `iconSize` in the Tamagui StyledButton base declaration
 * that precedes ButtonOwnProps in the built .d.ts — that
 * base's icon/iconSize entries are omitted/redeclared by
 * ButtonOwnProps and are not ButtonProps; the forbidden-prop
 * contract applies to ButtonProps only, and is asserted
 * there as prop declarations.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import type { ReactNode } from "react";

import "../../../test/registerSvgStub.js";
import { readRepoFile } from "../../../test/sourceRead.js";
import { loadInternalDist } from "../../../test/internalDist.js";
import { loadSsrCore, renderSsr } from "../../../test/ssrRuntime.js";
import * as skeletonLoading from "../../../test/skeletonLoadingShared.js";


const noop = () => null;

type TestComponent = (props: Record<string, unknown>) => ReactNode;
type TestRuntime = {
  Button: TestComponent;
  BlankWord: TestComponent;
};

let runtimePromise: Promise<TestRuntime> | undefined;
function loadRuntime(): Promise<TestRuntime> {
  runtimePromise ??= (async () => {
    const { dist } = await loadSsrCore();
    return {
      Button: dist.Button as TestComponent,
      BlankWord: dist.BlankWord as TestComponent,
    };
  })();
  return runtimePromise;
}
async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element);
}

void describe("buttonGhostProp", () => {
  void test("SSR: the ghost prop renders the label in a real button (#463)", async () => {
    const { Button } = await loadRuntime();
    const html = await renderToHtml(
      <Button ghost={true} onPress={noop}>
        Ghost action
      </Button>,
    );
    assert.ok(html.includes("<button"), "renders a real button element");
    assert.ok(html.includes("Ghost action"), "the label renders");
  });
  void test("SSR: the deprecated ghost variant still renders for hosts that spell it (#463)", async () => {
    // Deprecation, not removal (Stephen's 2026-11-06 adjustment):
    // hosts still spelling variant="ghost" render unchanged
    // until their usages are removed.
    const { Button } = await loadRuntime();
    const html = await renderToHtml(
      <Button variant="ghost" onPress={noop}>
        Legacy ghost
      </Button>,
    );
    assert.ok(html.includes("<button"), "renders a real button element");
    assert.ok(html.includes("Legacy ghost"), "the label renders");
  });
});
void describe("buttonIcon", () => {
  void test("the standalone IconButton is removed from the built surface (#178 decision change)", async () => {
    const dist: Record<string, unknown> = await loadInternalDist();
    assert.equal(
      dist.IconButton,
      undefined,
      "IconButton must not be exported — Button's icon slot replaces it",
    );
    const moduleTypes = readRepoFile("dist/widgets/actions/Button.d.ts");
    assert.ok(!moduleTypes.includes("IconButton"), "the built Button module must not name IconButton");
  });
  void test("the icon slot takes an icon NAME on the built type surface (#178)", () => {
    const types = readRepoFile("dist/widgets/actions/Button.d.ts");
    // Scope to Button's own props: the built file first
    // declares Tamagui's StyledButton base, whose own
    // icon/iconSize surface ButtonOwnProps omits and
    // redeclares — those base entries are not ButtonProps.
    const ownStart = types.indexOf("type ButtonOwnProps");
    const ownEnd = types.indexOf("export declare const Button");
    assert.ok(ownStart !== -1 && ownEnd > ownStart, "the built file declares Button's own props");
    const ownTypes = types.slice(ownStart, ownEnd);
    assert.match(ownTypes, /icon\?: IconName;/, "the slot is typed by icon name, not a component");
    assert.match(ownTypes, /icon: IconName;/, "the icon shapes carry the icon name");
    assert.ok(
      !types.includes("ComponentType<IconComponentProps>"),
      "the slot no longer takes a caller-supplied icon component",
    );
    assert.ok(
      !/icon(?:Color|Size|Style|StrokeWidth)\s*\??:/.test(ownTypes),
      "no icon color/size/style props may exist on ButtonProps — Button owns the glyph's size and ink",
    );
  });

  /**
   * The glyph itself renders inert under the harness's
   * react-native-svg stub: the runtime checks below pin the
   * button's own markup — element, accessible name, label
   * presence.
   */

  void test("SSR: icon + label renders the label in a real button, with no leaked RN attributes (#178)", async () => {
    const { Button } = await loadRuntime();
    const html = await renderToHtml(
      <Button icon="print" variant="secondary" onPress={noop}>
        Print recipe
      </Button>,
    );
    assert.ok(html.includes("<button"), "renders a real button element");
    assert.ok(html.includes("Print recipe"), "the label text renders");
    assert.ok(!/accessibilitylabel/i.test(html), "no leaked RN accessibility attributes");
    assert.ok(!html.includes("[object Object]"), "no stringified state object in the DOM");
  });
  void test("SSR: icon-only renders no text and carries the required label as its name (#178)", async () => {
    const { Button } = await loadRuntime();
    const html = await renderToHtml(
      <Button
        icon="warning"
        variant="danger"
        size="lg"
        accessibilityLabel="Delete recipe"
        onPress={noop}
      />,
    );
    assert.ok(html.includes('aria-label="Delete recipe"'), "the label names the button on web");
    assert.ok(!html.includes(">Delete recipe<"), "no visible label text is rendered");
    const sm = await renderToHtml(
      <Button icon="print" size="sm" accessibilityLabel="Print recipe" onPress={noop} />,
    );
    assert.ok(sm.includes('aria-label="Print recipe"'));
    assert.ok(!sm.includes(">Print recipe<"), "no visible label text is rendered");
  });
  void test('SSR: children that render nothing (false, "") are treated as icon-only, never left unnamed (#178)', async () => {
    const { Button } = await loadRuntime();
    for (const emptyChild of [false, ""]) {
      const html = await renderToHtml(
        <Button icon="print" accessibilityLabel="Print recipe" onPress={noop}>
          {emptyChild}
        </Button>,
      );
      assert.ok(
        html.includes('aria-label="Print recipe"'),
        `child ${JSON.stringify(emptyChild)}: the required label names the button`,
      );
      assert.ok(!html.includes(">Print recipe<"), "no visible label text is rendered");
    }
  });
  void test("SSR: a loading Button is disabled and shows its spinner with the label unchanged (#1118)", async () => {
    const { Button } = await loadRuntime();
    const html = await renderToHtml(
      <Button loading={true} variant="secondary" onPress={noop}>
        Generate image
      </Button>,
    );
    assert.ok(html.includes("Generate image"), "the label text is unchanged while loading");
    assert.ok(html.includes('aria-label="Loading"'), "the spinner renders in the icon slot");
    assert.ok(html.includes('aria-disabled="true"'), "a loading button is disabled");
    const resting = await renderToHtml(
      <Button variant="secondary" onPress={noop}>
        Generate image
      </Button>,
    );
    assert.ok(!resting.includes('aria-label="Loading"'), "no spinner when not loading");
  });
  void test("SSR: a disabled icon-only Button reports aria-disabled; a plain Button renders no glyph (#178)", async () => {
    const { Button } = await loadRuntime();
    const disabled = await renderToHtml(
      <Button icon="print" accessibilityLabel="Print recipe" disabled={true} onPress={noop} />,
    );
    assert.ok(disabled.includes('aria-disabled="true"'), "disabled is reported on web");
    const plain = await renderToHtml(<Button onPress={noop}>Save recipe</Button>);
    assert.ok(plain.includes("Save recipe"), "the plain labeled button is unchanged");
    assert.ok(
      !plain.includes("aria-label"),
      "no accessible name beyond the label text without the icon prop",
    );
  });
});
void describe("buttonNoStyleProps", () => {
  void test("the danger tone is a semantic Button prop on the built type surface (#480)", () => {
    const types = readRepoFile("dist/widgets/actions/Button.d.ts");
    assert.match(types, /tone\?: "default" \| "danger"/);
  });
  void test("SSR: a danger-tone Button renders its label in a real button (#480)", async () => {
    const { Button } = await loadRuntime();
    const html = await renderToHtml(
      <Button variant="secondary" tone="danger" onPress={noop}>
        Delete entry
      </Button>,
    );
    assert.ok(html.includes("<button"), "renders a real button element");
    assert.ok(html.includes("Delete entry"), "the label renders");
  });
});
void describe("buttonWebAria", () => {
  void test("SSR: a labeled Button renders aria-label and no leaked RN attributes (#235)", async () => {
    const { Button } = await loadRuntime();
    const html = await renderToHtml(
      <Button
        accessibilityLabel="Reveal blank word 1 of 2"
        accessibilityState={{
          selected: true,
        }}
        onPress={noop}
      >
        x
      </Button>,
    );
    assert.ok(
      html.includes('aria-label="Reveal blank word 1 of 2"'),
      `expected aria-label in: ${html.slice(html.indexOf("<button"), html.indexOf("<button") + 400)}`,
    );
    assert.ok(html.includes('aria-selected="true"'), "state.selected must render as aria-selected");
    assert.ok(!/accessibilitylabel/i.test(html), "accessibilitylabel must not leak to the DOM");
    assert.ok(!/accessibilitystate/i.test(html), "accessibilitystate must not leak to the DOM");
    assert.ok(!/accessibilityrole/i.test(html), "accessibilityrole must not leak to the DOM");
    assert.ok(!html.includes("[object Object]"), "no stringified state object in the DOM");
  });
  void test("SSR: a disabled Button reports aria-disabled (#235)", async () => {
    const { Button } = await loadRuntime();
    const html = await renderToHtml(
      <Button disabled={true} accessibilityLabel="Save">
        Save
      </Button>,
    );
    assert.ok(html.includes('aria-label="Save"'));
    assert.ok(html.includes('aria-disabled="true"'));
    assert.ok(!/accessibilitystate/i.test(html));
  });
  void test("SSR: a hidden BlankWord's button has the accessible name from the issue (#235)", async () => {
    const { BlankWord } = await loadRuntime();
    const html = await renderToHtml(
      <BlankWord word="faith" revealed={false} onReveal={noop} index={0} total={2} />,
    );
    assert.ok(
      html.includes('aria-label="Reveal blank word 1 of 2"'),
      "the blank must be findable by role+name (spudly/memorize#53)",
    );
    assert.ok(!/accessibilitylabel/i.test(html));
    assert.ok(!/accessibilitystate/i.test(html));
    assert.ok(!html.includes("[object Object]"));
  });
  void test("SSR: a revealed BlankWord's text carries its label as aria-label via Text (#235)", async () => {
    const { BlankWord } = await loadRuntime();
    const html = await renderToHtml(
      <BlankWord word="faith" revealed={true} onReveal={noop} index={0} total={2} />,
    );
    assert.ok(html.includes('aria-label="Revealed: faith"'));
    assert.ok(!/accessibilitylabel/i.test(html));
  });
});

// Folded from textAction.test.ts (#1103): the TextAction removal
// contract is carried by Button, which inherited its treatment.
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
    join(dirname(fileURLToPath(import.meta.url)), "../../..", "dist", "widgets", "actions", "Button.d.ts"),
    "utf8",
  );
  // Word-boundary pins: TextActionCardRow is a surviving,
  // different component whose name contains this substring.
  assert.ok(!/\bTextAction\b/.test(types), "the built type surface must not export TextAction");
  assert.ok(!/\bTextActionProps\b/.test(types), "TextActionProps must not be exported");
});

void test("T1: a Button inside a LoadingScope renders the rectangle-skeleton treatment", async () => {
  const { noop, loadRuntime, renderToHtml } = skeletonLoading;
  const { Button, LoadingScope } = await loadRuntime();
  const scoped = await renderToHtml(
    <LoadingScope active={true}>
      <Button onPress={noop}>ScopedAction</Button>
    </LoadingScope>,
  );
  assert.ok(scoped.includes("ScopedAction"), "the skeleton button keeps its label (its size)");
  assert.match(scoped, /aria-hidden="true"/, "the skeleton button is hidden from assistive tech");
  assert.match(scoped, /aria-disabled="true"/, "the skeleton button renders disabled");
  const scopedLink = await renderToHtml(
    <LoadingScope active={true}>
      <Button href="/secret-destination">ScopedLink</Button>
    </LoadingScope>,
  );
  assert.ok(scopedLink.includes("ScopedLink"), "the skeleton link keeps its label");
  assert.ok(
    !scopedLink.includes("/secret-destination"),
    "the skeleton link's href is withheld — it cannot be followed",
  );
  const plain = await renderToHtml(<Button onPress={noop}>PlainAction</Button>);
  assert.ok(plain.includes("PlainAction"), "a Button outside any scope renders its label");
  assert.ok(
    !plain.includes('aria-disabled="true"'),
    "a Button outside any scope is not disabled by the scope",
  );
  const plainLink = await renderToHtml(<Button href="/visible-destination">PlainLink</Button>);
  assert.ok(
    plainLink.includes('href="/visible-destination"'),
    "a link Button outside any scope keeps its href",
  );
});

void test("T1: a ghost Button inside a LoadingScope renders a text bone, no filled box", async () => {
  const { noop, loadRuntime, renderToHtml, hiddenBones } = skeletonLoading;
  const { Button, LoadingScope } = await loadRuntime();
  const scopedGhost = await renderToHtml(
    <LoadingScope active={true}>
      <Button ghost={true} size="sm" onPress={noop}>
        GhostAction
      </Button>
    </LoadingScope>,
  );
  assert.equal(hiddenBones(scopedGhost), 1, "a scoped ghost Button renders exactly 1 text bone");
  assert.ok(
    !scopedGhost.includes(">GhostAction<"),
    "the ghost skeleton shows no label text — the bone replaces it",
  );
  assert.match(
    scopedGhost,
    /aria-hidden="true"/,
    "the ghost skeleton is hidden from assistive tech",
  );
  const scopedGhostLink = await renderToHtml(
    <LoadingScope active={true}>
      <Button ghost={true} href="/ghost-destination">
        GhostLink
      </Button>
    </LoadingScope>,
  );
  assert.equal(hiddenBones(scopedGhostLink), 1, "a scoped ghost link renders exactly 1 text bone");
  assert.ok(
    !scopedGhostLink.includes("/ghost-destination"),
    "the ghost skeleton link's href is withheld",
  );

  // The deprecated variant spelling skeletonizes the same way.
  const scopedVariant = await renderToHtml(
    <LoadingScope active={true}>
      <Button variant="ghost" onPress={noop}>
        VariantGhost
      </Button>
    </LoadingScope>,
  );
  assert.equal(hiddenBones(scopedVariant), 1, "a scoped variant=ghost Button renders 1 text bone");
  assert.ok(!scopedVariant.includes(">VariantGhost<"), "the variant ghost shows no label text");

  // Outside a scope a ghost Button is unchanged: label, no bone.
  const plainGhost = await renderToHtml(
    <Button ghost={true} onPress={noop}>
      PlainGhost
    </Button>,
  );
  assert.equal(hiddenBones(plainGhost), 0, "an unscoped ghost Button renders no bones");
  assert.ok(plainGhost.includes("PlainGhost"), "an unscoped ghost Button renders its label");
});
