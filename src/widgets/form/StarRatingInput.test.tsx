/**
 * Contract test for the StarRatingInput adapter-parity props
 * (spudly/design-system#159).
 *
 * The eciperay app adapter `ui/StarRatingInput` wrapped the DS component
 * to supply four behaviors it lacked: a `tone` (dark cooking-overlay
 * variant), toggle-off (tap the current rating to clear), readOnly, and
 * disabled. This test pins the DS-side contract so the adapter can be
 * deleted: the props exist, toggle-off is opt-in via `allowClear` and
 * clears through `onChange(0)`, readOnly renders no radio buttons, and
 * disabled blocks presses.
 *
 * Source scan, not a render test: the invariant is a per-literal
 * property of the component source, matching this repo's other
 * component contract tests. Comments are stripped before scanning so
 * explanatory comments cannot satisfy the patterns.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReactNode } from "react";

import { readCode as codeOf } from "../../../test/sourceRead.js";
import { loadSsrCore, loadVoiceRuntime, renderSsr, type TypedSsrRuntime } from "../../../test/ssrRuntime.js";
import * as formControlsError from "../../../test/formControlsErrorShared.js";

const code = codeOf("src/widgets/form/StarRatingInput.tsx");
void test("StarRatingInput declares tone, allowClear, readOnly and disabled props (#159)", () => {
  assert.match(code, /tone\?: StarRatingTone/);
  assert.match(code, /allowClear\?: boolean/);
  assert.match(code, /readOnly\?: boolean/);
  assert.match(code, /disabled\?: boolean/);
  assert.match(code, /tone = "default"/);
  assert.match(code, /allowClear = false/);
});
void test("dark tone renders unselected stars near-white at reduced opacity (#159)", () => {
  assert.match(code, /tone === "dark"/);
  assert.match(code, /tokens\.colors\.gray\.gray1/);
});
void test("dark tone renders the label in near-white ink so it stays legible on dark surfaces (#334)", () => {
  assert.match(
    code,
    /style=\{tone === "dark" \? \{ color: tokens\.colors\.gray\.gray1 \} : undefined\}/,
  );
});
void test("allowClear clears through onChange(0) only when enabled (#159)", () => {
  assert.match(code, /onChange\(allowClear && star === value \? 0 : star\)/);
});
void test("readOnly renders a static image-role display, not radio buttons (#159)", () => {
  assert.match(code, /readOnly \? \(/);
  // #235: the role crosses through platformAccessibilityProps (the
  // helper-call object form), which maps image -> img + aria-label
  // on web instead of leaking the RN props as raw HTML attributes.
  assert.match(code, /accessibilityRole: "image"/);
  assert.match(code, /voice\.starRatingInput\.ratedLabel\(value\)/);
});
void test("disabled blocks presses and dims the radiogroup (#159)", () => {
  assert.match(code, /if \(disabled\) \{\s*return;/);
  assert.match(code, /opacity=\{disabled \? 0\.5 : 1\}/);
  assert.match(code, /accessibilityState: \{ disabled \}/);
});
void test("disabled stars leave the focus order on both platforms (#316)", () => {
  // Native: `focusable={false}` alongside the Tamagui `disabled`
  // prop, riding a native-only spread (Tamagui's stack types do not
  // declare the RN View prop) — a disabled star is not a focus stop.
  assert.match(code, /disabled=\{disabled\}/);
  assert.match(code, /disabled && !isWeb/);
  assert.match(code, /focusable: false/);
  // Web: the tab order mirrors it — disabled stars carry
  // tabIndex -1, enabled stars 0 (the Badge / Button pattern).
  assert.match(code, /tabIndex=\{disabled \? -1 : 0\}/);
});
void test("the disabled announcement is consistent on web (#316)", () => {
  // The translator's aria-disabled (from accessibilityState) is
  // restated explicitly on web AFTER the Tamagui `disabled` prop,
  // so a disabled star can never render `aria-disabled="false"`
  // alongside its disabled state.
  assert.match(code, /isWeb \? \{ "aria-disabled": disabled \} : null/);
});
void test("enabled stars activate from the keyboard on web (#316)", () => {
  // Focusable enabled stars must be activatable: Enter and Space
  // invoke the same change as a press, held-key repeats ignored,
  // and disabled stars never activate.
  assert.match(code, /onKeyDown=\{handleKeyDown\}/);
  assert.match(code, /event\.key === "Enter" \|\| event\.key === " "/);
  assert.match(code, /!event\.repeat/);
});

// Runtime (SSR, against the built output) pins for #316, mirroring
// the buttonWebAria harness: the source pins above hold the shape,
// these hold what web actually renders.
type Runtime = TypedSsrRuntime<{
  VoiceProvider: import("react").ComponentType<{ voice?: unknown; children?: ReactNode }>;
  fixtureVoice: unknown;
  StarRatingInput: import("react").ComponentType<{
    value?: number;
    onChange?: () => null;
    disabled?: boolean;
    readOnly?: boolean;
  }>;
}>;

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const { React, renderToString, TamaguiProvider, dist } = await loadSsrCore();
    const { VoiceProvider, fixtureVoice } = await loadVoiceRuntime();
    return {
      React,
      renderToString,
      TamaguiProvider: TamaguiProvider as Runtime["TamaguiProvider"],
      createTamaguiConfig: dist.createTamaguiConfig as Runtime["createTamaguiConfig"],
      baseTheme: dist.baseTheme,
      VoiceProvider: VoiceProvider as Runtime["VoiceProvider"],
      fixtureVoice,
      StarRatingInput: dist.StarRatingInput as Runtime["StarRatingInput"],
    };
  })();
  return runtimePromise;
}
async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { voice: true });
}
function starTags(html: string) {
  return html.match(/<[a-z]+[^>]*aria-label="Rate [^>]*>/g) ?? [];
}
const noop = () => null;
void test("SSR: disabled stars render aria-disabled=true and tabindex=-1, never a contradiction (#316)", async () => {
  const { StarRatingInput } = await loadRuntime();
  const html = await renderToHtml(<StarRatingInput value={3} onChange={noop} disabled={true} />);
  const tags = starTags(html);
  assert.equal(tags.length, 5, "five star controls render");
  for (const tag of tags) {
    assert.ok(tag.includes('aria-disabled="true"'), `disabled is announced: ${tag}`);
    assert.ok(!tag.includes('aria-disabled="false"'), `no contradictory announcement: ${tag}`);
    assert.ok(tag.includes('tabindex="-1"'), `out of the tab order: ${tag}`);
    assert.ok(!/ disabled[ =>]/.test(tag), `no native disabled attribute fighting aria: ${tag}`);
  }
});
void test("SSR: enabled stars stay in the tab order with aria-disabled=false (#316)", async () => {
  const { StarRatingInput } = await loadRuntime();
  const html = await renderToHtml(<StarRatingInput value={3} onChange={noop} />);
  const tags = starTags(html);
  assert.equal(tags.length, 5, "five star controls render");
  for (const tag of tags) {
    assert.ok(tag.includes('tabindex="0"'), `enabled star is focusable: ${tag}`);
    assert.ok(tag.includes('aria-disabled="false"'), `enabled star announces enabled: ${tag}`);
  }
});
void test("SSR: readOnly renders no focusable star controls (#316)", async () => {
  const { StarRatingInput } = await loadRuntime();
  const html = await renderToHtml(<StarRatingInput value={3} onChange={noop} readOnly={true} />);
  assert.equal(starTags(html).length, 0, "no radio star controls in the static display");
  assert.ok(html.includes('aria-label="Rated 3 out of 5 stars"'), "the static display is named");
  assert.ok(!html.includes('tabindex="-1"'), "no disabled-star treatment in the read-only display");
});

void test("SSR: StarRatingInput gains the same Alert error treatment (#804)", async () => {
  const { loadRuntime, renderToHtml, assertAlertError } = formControlsError;
  const { StarRatingInput } = await loadRuntime();
  const html = await renderToHtml(
    <StarRatingInput id="rating" label="Rating" value={0} onChange={() => null} error="Rate it." />,
  );
  assertAlertError(html, "Rate it.", "StarRatingInput");
  assert.ok(
    html.includes('aria-describedby="rating-error"'),
    "StarRatingInput: the radiogroup describes itself by the error id",
  );
});
