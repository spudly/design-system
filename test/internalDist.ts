/**
 * Internal dist surface for the contract tests (#298).
 *
 * Since #1258 the package has no root entry: each layer ships
 * as its own subpath (the widgets as per-component subpaths
 * such as `@spudly/ui/widgets/actions/Button` and
 * `@spudly/ui/views/eciperay/SignInForm` (#1270),
 * and so on — see test/packageExports.test.ts). The tests in
 * this repo exercise the building blocks through one merged
 * surface, so they load them from their internal dist modules
 * instead of importing several subpaths.
 * These are file paths inside this repo, not package imports:
 * they bypass the package `exports` map and are not a consumer
 * import path. (Icons are deliberately not merged in: the icons
 * module imports react-native-svg, which does not load in plain
 * Node — icon contract tests scan its source or load its own
 * module, as before.)
 *
 * The merge mirrors the pre-#298 root surface minus the pages:
 * components and views (#438 Part 2) over themes over tokens
 * over the config factories.
 * Loads lazily so a test file's source-scan tests still run when
 * the build output is missing.
 */
import { loadViewsDist } from "./viewsDist.js";
import { loadWidgetsDist } from "./widgetsDist.js";

export async function loadInternalDist(): Promise<Record<string, unknown>> {
  const [components, views, baseThemeModule, eciperayThemeModule, memorizeThemeModule, tagColors, tokens, config] =
    await Promise.all([
      loadWidgetsDist(),
      loadViewsDist(),
      import("../dist/themes/base.js") as Promise<Record<string, unknown>>,
      import("../dist/themes/eciperay.js") as Promise<Record<string, unknown>>,
      import("../dist/themes/memorize.js") as Promise<Record<string, unknown>>,
      import("../dist/themes/tagColors.js") as Promise<Record<string, unknown>>,
      import("../dist/tokens/tokens.js") as Promise<Record<string, unknown>>,
      import("../dist/tamagui.config.js") as Promise<Record<string, unknown>>,
    ]);
  const themes = { ...baseThemeModule, ...eciperayThemeModule, ...memorizeThemeModule };
  return { ...tokens, ...themes, ...tagColors, ...config, ...views, ...components };
}
