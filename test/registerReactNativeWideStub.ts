/**
 * Registers the wide-viewport react-native stub for this test
 * process.
 *
 * Same redirect as ./registerReactNativeStub.ts, plus a
 * useWindowDimensions stub reporting a wide viewport, so the page
 * under test takes its week view when days are supplied.
 *
 * A static import of this module is enough: static imports
 * evaluate before the test file's dynamic dist imports run.
 */
import { register } from "node:module";

const reactNativeStubUrl =
  "data:text/javascript,export%20function%20FlatList%28%29%7Breturn%20null%3B%7D%0Aexport%20function%20View%28%29%7Breturn%20null%3B%7D%0Aexport%20function%20useWindowDimensions%28%29%7Breturn%20%7Bwidth%3A1280%2Cheight%3A800%2Cscale%3A2%2CfontScale%3A2%7D%3B%7D%0A";
// eslint-disable-next-line @typescript-eslint/no-deprecated -- node:module register() loads external/data-URL loader hooks before test imports; registerHooks() cannot register hook modules by URL
register(
  `data:text/javascript,${encodeURIComponent(
    `export async function resolve(specifier, context, nextResolve) {\n` +
      `  if (specifier === "react-native") return { shortCircuit: true, url: ${JSON.stringify(reactNativeStubUrl)} };\n` +
      `  return nextResolve(specifier, context);\n` +
      `}`,
  )}`,
);
