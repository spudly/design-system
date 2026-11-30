/**
 * Internal dist surface for the contract tests (#298).
 *
 * The published package root (dist/index.js) exports page
 * components plus the #411 additions (the brand themes and their
 * types and `createTamaguiConfig`) — no
 * other widgets, icons, tokens, tag colors, or Tamagui config
 * factories, and no subpaths. The tests in this
 * repo still exercise those internal building blocks directly,
 * so they load them from their internal dist modules instead.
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
export async function loadInternalDist(): Promise<Record<string, unknown>> {
  const [components, views, themes, tagColors, tokens, config] = await Promise.all([
    import("../dist/widgets/index.js") as Promise<Record<string, unknown>>,
    import("../dist/views/index.js") as Promise<Record<string, unknown>>,
    import("../dist/themes/index.js") as Promise<Record<string, unknown>>,
    import("../dist/themes/tagColors.js") as Promise<Record<string, unknown>>,
    import("../dist/tokens/index.js") as Promise<Record<string, unknown>>,
    import("../dist/tamagui.config.js") as Promise<Record<string, unknown>>,
  ]);
  return { ...tokens, ...themes, ...tagColors, ...config, ...views, ...components };
}
