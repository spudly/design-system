import type { TamaguiBuildOptions } from "tamagui";

// Tamagui compiler options for the build-time CSS generation (#1254):
// `tamagui generate-css` (run by tools/buildStylesCss.ts as the second
// half of `npm run build`) loads this file to find the configuration
// entry whose CSS it emits as dist/styles.css.
const config: TamaguiBuildOptions = {
  config: "./tamagui.css.config.ts",
  components: ["tamagui"],
  // The DS module graph reaches react-native-svg and
  // @react-native-picker/picker, which the compiler marks external;
  // evaluating them in Node pulls in the real react-native package,
  // whose Flow syntax plain Node cannot parse ("Unexpected token
  // 'typeof'" — spike-verified 2026-12-18). Both are runtime-only and
  // create no config or styled components, so static evaluation can
  // safely skip them.
  dangerouslyIgnoreStaticEvaluationModules: ["react-native-svg", "@react-native-picker/picker"],
};

export default config;
