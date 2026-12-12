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

async function renderInk(variant: string | undefined, ghost = false, dangerTone = false) {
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
    assert.ok((await renderInk(undefined)).includes("#ffffff"), "primary filled takes onPrimary");
    assert.ok((await renderInk("secondary")).includes("#171717"), "secondary takes gray10");
    assert.ok((await renderInk("ghost")).includes("#4338ca"), "the ghost variant takes the link role");
    assert.ok((await renderInk("danger")).includes("#ffffff"), "danger filled takes white");
    assert.ok((await renderInk("accent")).includes("#ffffff"), "accent filled takes white");
  });

  void test("ghost forms take the variant's own ink from the theme roles", async () => {
    assert.ok((await renderInk(undefined, true)).includes("#4f46e5"), "ghost primary takes primary7");
    assert.ok((await renderInk("secondary", true)).includes("#171717"), "ghost secondary takes gray10");
    assert.ok((await renderInk("danger", true)).includes("#dc2626"), "ghost danger takes danger7");
    assert.ok((await renderInk("accent", true)).includes("#818cf8"), "ghost accent takes the accent role");
  });

  void test("the danger tone overrides both forms", async () => {
    assert.ok((await renderInk("primary", false, true)).includes("#b91c1c"), "danger8 on filled");
    assert.ok((await renderInk("accent", true, true)).includes("#b91c1c"), "danger8 on ghost");
  });
});
