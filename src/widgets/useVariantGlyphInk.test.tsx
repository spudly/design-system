/**
 * Tests for useVariantGlyphInk (#1032 tranche 8): a Button
 * variant's glyph ink — the same colors the variant's text
 * label gets, resolved concretely for react-native-svg.
 * Asserted by rendering a probe under the harness's base
 * theme: filled forms take the label ink (onPrimary / link /
 * white), ghost forms take the variant's own ink read from
 * the theme roles, fixed token inks bypass the theme, and the
 * danger tone takes danger8 outright.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { readCode } from "../../test/sourceRead.js";
import { createDistModuleLoader, renderToHtml } from "../../test/contentFormWidgetsSsr.js";

const code = readCode("src/widgets/useVariantGlyphInk.ts");

type GlyphInkHook = (variant: string | undefined, ghost?: boolean, dangerTone?: boolean) => string;

const loadHook = createDistModuleLoader<{ useVariantGlyphInk: GlyphInkHook }>(
  "widgets/useVariantGlyphInk",
  (mod) => ({ useVariantGlyphInk: mod.useVariantGlyphInk as GlyphInkHook }),
);

async function renderInk(variant?: string, ghost = false, dangerTone = false) {
  const { useVariantGlyphInk } = await loadHook();
  function Probe() {
    const ink = useVariantGlyphInk(variant, ghost, dangerTone);
    return <span>{ink}</span>;
  }
  return renderToHtml(<Probe />);
}

void test("useVariantGlyphInk ships in the built widgets module", async () => {
  const { useVariantGlyphInk } = await loadHook();
  assert.equal(typeof useVariantGlyphInk, "function");
});

void test("the danger tone and the fixed-token inks bypass the theme roles (source)", () => {
  assert.match(code, /if \(dangerTone\) return tokens\.colors\.danger\.danger8;/, "danger tone wins");
  assert.match(code, /case "danger": \{\s+return tokens\.colors\.danger\.danger7;/, "ghost danger ink");
  assert.match(code, /roleValue\("accent"\) \?\? "#b45309"/, "ghost accent falls back to amber 700");
  assert.match(code, /roleValue\("onPrimary"\) \?\? "#ffffff"/, "filled primary falls back to white");
});

void describe("useVariantGlyphInk SSR (base theme)", () => {
  void test("filled forms take the label ink", async () => {
    const primary = await renderInk();
    assert.ok(primary.includes("#ffffff"), "primary filled takes onPrimary");
    const secondary = await renderInk("secondary");
    assert.ok(secondary.includes("#171717"), "secondary takes gray10");
    const ghost = await renderInk("ghost");
    assert.ok(ghost.includes("#4338ca"), "the ghost variant takes the link role");
    const danger = await renderInk("danger");
    assert.ok(danger.includes("#ffffff"), "danger filled takes white");
    const accent = await renderInk("accent");
    assert.ok(accent.includes("#ffffff"), "accent filled takes white");
  });

  void test("ghost forms take the variant's own ink from the theme roles", async () => {
    const primary = await renderInk(undefined, true);
    assert.ok(primary.includes("#4f46e5"), "ghost primary takes primary7");
    const secondary = await renderInk("secondary", true);
    assert.ok(secondary.includes("#171717"), "ghost secondary takes gray10");
    const danger = await renderInk("danger", true);
    assert.ok(danger.includes("#dc2626"), "ghost danger takes danger7");
    const accent = await renderInk("accent", true);
    assert.ok(accent.includes("#818cf8"), "ghost accent takes the accent role");
  });

  void test("the danger tone overrides both forms", async () => {
    const filled = await renderInk("primary", false, true);
    assert.ok(filled.includes("#b91c1c"), "danger8 on filled");
    const ghost = await renderInk("accent", true, true);
    assert.ok(ghost.includes("#b91c1c"), "danger8 on ghost");
  });
});
