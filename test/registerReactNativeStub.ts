/**
 * Registers the react-native stub for this test process.
 *
 * BoundedList imports react-native, whose Flow-typed source plain
 * Node cannot parse; this redirects the bare specifier to an inert
 * stub (FlatList + View) before the page module is imported. The
 * tests inspect the BoundedList element's props and call its
 * renderItem — they never render the FlatList itself.
 *
 * A static import of this module is enough: static imports
 * evaluate before the test file's dynamic dist imports run.
 */
import { register } from "node:module";

const reactNativeStubUrl =
  "data:text/javascript,export%20function%20FlatList()%7Breturn%20null%3B%7D%0Aexport%20function%20View()%7Breturn%20null%3B%7D%0A";
// eslint-disable-next-line @typescript-eslint/no-deprecated -- node:module register() loads external/data-URL loader hooks before test imports; registerHooks() cannot register hook modules by URL
register(
  `data:text/javascript,${encodeURIComponent(
    `export async function resolve(specifier, context, nextResolve) {\n` +
      `  if (specifier === "react-native") return { shortCircuit: true, url: ${JSON.stringify(reactNativeStubUrl)} };\n` +
      `  return nextResolve(specifier, context);\n` +
      `}`,
  )}`,
);
