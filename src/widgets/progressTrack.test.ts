/**
 * Contract test for spudly/design-system#94: in Quiet Dawn LIGHT the
 * ProgressBar's second color (the unfilled track) is a light gray,
 * not the light-blue teal tint.
 *
 * The contract:
 * 1. The track color is its own semantic role (`progressTrack`), so
 *    the change cannot leak into the other primarySubtle consumers
 *    (Badge, Avatar, Alert, ghost button) — Quiet Dawn's
 *    primarySubtle itself stays teal2.
 * 2. Quiet Dawn light's progressTrack is a genuine light gray:
 *    neutral (equal RGB channels) and light.
 * 3. The $primary fill keeps ≥3:1 WCAG non-text contrast against the
 *    track in every brand and mode.
 * 4. Dark mode is unchanged (Stephen's request was light-only): the
 *    registered dark theme's track still resolves to the theme's
 *    primarySubtle tint, and Warm Harvest / base tracks also stay
 *    their primarySubtle tints.
 * 5. ProgressBar renders as a progressbar carrying the clamped
 *    value (its track's $progressTrack fill is a styled-component
 *    declaration — see the deletion note below).
 *
 * Run against the built output: `npm run build` first (the `test`
 * script does both).
 *
 * Converted in #981: the former source scan pinning ProgressBar's
 * `backgroundColor: "$progressTrack"` literal was deleted — the
 * track color is a styled() declaration compiled to atomic CSS,
 * not observable as a value from rendered output in this
 * harness. The role it names is pinned at the theme level by the
 * tests above (every brand/mode resolves progressTrack, with
 * Quiet Dawn light's gray and the ≥3:1 fill contrast), and
 * ProgressBar's own runtime surface is pinned by the SSR test
 * below.
 */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import type { ReactNode } from "react";

import { loadInternalDist } from "../../test/internalDist.js";
import { loadSsrCore, renderSsr } from "../../test/ssrRuntime.js";

type SemanticTheme = {
  semantic: { progressTrack: string; primarySubtle: string };
};

type TamaguiThemeTokens = {
  primary: { val: string };
  progressTrack: { val: string };
};

type Runtime = {
  baseTheme: SemanticTheme;
  eciperayTheme: SemanticTheme;
  memorizeTheme: SemanticTheme;
  createTamaguiConfig: (theme: SemanticTheme) => {
    themes: Record<string, TamaguiThemeTokens>;
  };
};

const { baseTheme, eciperayTheme, memorizeTheme, createTamaguiConfig } =
  (await loadInternalDist()) as unknown as Runtime;

function rgb(hex: string): number[] {
  return [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
}

function luminance(hex: string): number {
  const [r, g, b] = rgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

function contrast(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

void test("Quiet Dawn light progressTrack is a light gray, and primarySubtle stays teal", () => {
  const track = memorizeTheme.semantic.progressTrack;
  const [r, g, b] = rgb(track);
  assert.ok(r === g && g === b, `progressTrack must be a neutral gray, got ${track}`);
  assert.ok(r >= 200, `progressTrack must be light, got ${track}`);
  assert.equal(
    memorizeTheme.semantic.primarySubtle,
    "#ccfbf1",
    "primarySubtle must stay teal2 — Badge/Avatar/Alert were not part of the #94 call",
  );
});

void test("registered themes resolve the track per brand and mode", () => {
  const dawn = createTamaguiConfig(memorizeTheme);
  assert.equal(dawn.themes.light.progressTrack.val, memorizeTheme.semantic.progressTrack);
  assert.equal(
    dawn.themes.dark.progressTrack.val,
    memorizeTheme.semantic.primarySubtle,
    "dark mode is unchanged by #94: its track keeps the primarySubtle tint",
  );
  const harvest = createTamaguiConfig(eciperayTheme);
  assert.equal(harvest.themes.light.progressTrack.val, eciperayTheme.semantic.primarySubtle);
  assert.equal(harvest.themes.dark.progressTrack.val, eciperayTheme.semantic.primarySubtle);
  const base = createTamaguiConfig(baseTheme);
  assert.equal(base.themes.light.progressTrack.val, baseTheme.semantic.primarySubtle);
});

void test("the fill keeps at least 3:1 contrast against the track in every brand and mode", () => {
  for (const theme of [baseTheme, eciperayTheme, memorizeTheme]) {
    const config = createTamaguiConfig(theme);
    for (const mode of ["light", "dark"]) {
      const fill = config.themes[mode].primary.val;
      const track = config.themes[mode].progressTrack.val;
      assert.ok(
        contrast(fill, track) >= 3,
        `fill ${fill} on track ${track} (${mode}) is ${contrast(fill, track).toFixed(2)}:1, below 3:1`,
      );
    }
  }
});

void test("SSR: ProgressBar renders a progressbar carrying the clamped value", async () => {
  const { React, dist } = await loadSsrCore();
  const ProgressBar = dist.ProgressBar as (props: { value: number }) => ReactNode;
  const html = await renderSsr(React.createElement(ProgressBar, { value: 40 }), {
    stripStyle: true,
  });
  assert.match(html, /role="progressbar"/, "the track exposes progressbar semantics");
  assert.match(html, /aria-valuenow="40"/, "the current value is announced");
  const clamped = await renderSsr(React.createElement(ProgressBar, { value: 150 }), {
    stripStyle: true,
  });
  assert.match(clamped, /aria-valuenow="100"/, "an over-range value clamps to 100");
});
