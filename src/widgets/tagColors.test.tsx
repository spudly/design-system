/**
 * Tests for the widget tag-color hooks (#1032 tranche 8):
 * useTagColorResolver / useTagColorShadeResolver read the
 * active theme's registered tag keys and fall back to the
 * Warm Harvest palette — asserted by rendering a probe under
 * the harness's base theme (Warm Harvest), plus the source
 * shape SSR cannot observe (the theme-key reads and the
 * string guards). The pure palette mapping itself is pinned
 * by src/themes/tagColors.test.ts.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { tagColorNames, warmHarvestTagColors, warmHarvestTagColorShades } from "../themes/tagColors.js";
import { readCode } from "../../test/sourceRead.js";
import { createDistModuleLoader, renderToHtml } from "../../test/contentFormWidgetsSsr.js";

const code = readCode("src/widgets/tagColors.ts");

type TagColorHooks = {
  useTagColorResolver: () => (name: (typeof tagColorNames)[number]) => string;
  useTagColorShadeResolver: () => (
    name: (typeof tagColorNames)[number],
    shade: "dark" | "light",
  ) => string;
};

const loadHooks = createDistModuleLoader<TagColorHooks>("widgets/tagColors", (mod) => ({
  useTagColorResolver: mod.useTagColorResolver as TagColorHooks["useTagColorResolver"],
  useTagColorShadeResolver:
    mod.useTagColorShadeResolver as TagColorHooks["useTagColorShadeResolver"],
}));

void test("the tag-color hooks ship in the built widgets module", async () => {
  const hooks = await loadHooks();
  assert.equal(typeof hooks.useTagColorResolver, "function");
  assert.equal(typeof hooks.useTagColorShadeResolver, "function");
});

void test("the resolvers read the theme's registered keys and delegate to the pure mapping", () => {
  assert.match(code, /theme\[tagColorThemeKey\(name\)\]/, "values are read under tagColorThemeKey");
  assert.match(
    code,
    /theme\[tagColorShadeThemeKey\(name, "dark"\)\]/,
    "dark shades are read under their registered key",
  );
  assert.match(
    code,
    /theme\[tagColorShadeThemeKey\(name, "light"\)\]/,
    "light shades are read under their registered key",
  );
  assert.match(code, /typeof variable\?\.val === "string"/, "only string theme values are taken");
  assert.match(code, /resolveTagColorValue\(name, themeColors\)/, "resolution delegates to themes");
  assert.match(code, /resolveTagColorShade\(name, shade, themeShades\)/, "shade resolution delegates");
});

void describe("tag-color hooks SSR (base theme = Warm Harvest)", () => {
  void test("the resolver returns the active theme's hex for every tag name", async () => {
    const { useTagColorResolver } = await loadHooks();
    function Probe() {
      const resolve = useTagColorResolver();
      return <span>{tagColorNames.map((name) => resolve(name)).join(",")}</span>;
    }
    const html = await renderToHtml(<Probe />);
    const expected = tagColorNames.map((name) => warmHarvestTagColors[name]).join(",");
    assert.ok(html.includes(expected), `every name resolves to its theme hex: ${expected}`);
    assert.ok(html.includes("#3b82f6"), "blue resolves to the Warm Harvest blue");
  });

  void test("the shade resolver returns the theme's dark/light pair", async () => {
    const { useTagColorShadeResolver } = await loadHooks();
    function Probe() {
      const resolveShade = useTagColorShadeResolver();
      return (
        <span>
          {resolveShade("blue", "dark")}|{resolveShade("blue", "light")}|
          {resolveShade("pink", "dark")}
        </span>
      );
    }
    const html = await renderToHtml(<Probe />);
    assert.ok(html.includes(warmHarvestTagColorShades.blue.dark), "the dark shade resolves");
    assert.ok(html.includes(warmHarvestTagColorShades.blue.light), "the light shade resolves");
    assert.ok(html.includes(warmHarvestTagColorShades.pink.dark), "other names resolve their pair");
  });
});
