/**
 * Module customization hooks for the contract-test harness:
 * redirect the bare `react-native-svg` specifier to the inert stub
 * in ./stubs/, and the picker's compiled ESM entry to its stub
 * (SelectField's native branch imports it via
 * src/widgets/form/nativePicker.ts, #991/#1014 — the package's
 * other entries reach the same unparseable react-native chain).
 * Any `.jpg` specifier redirects to the story-image stub: built
 * story modules import the committed story images (#1047), which
 * Node can neither resolve from dist nor parse as a module.
 * Registered by
 * ./registerSvgStub.ts; see that file for why this exists (#250).
 */
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const stubUrl = pathToFileURL(
  join(dirname(fileURLToPath(import.meta.url)), "stubs", "reactNativeSvg.ts"),
).href;

const pickerStubUrl = pathToFileURL(
  join(dirname(fileURLToPath(import.meta.url)), "stubs", "reactNativePicker.ts"),
).href;

const storyImageStubUrl = pathToFileURL(
  join(dirname(fileURLToPath(import.meta.url)), "stubs", "storyImage.ts"),
).href;

type NextResolve = (
  specifier: string,
  context: unknown,
) => Promise<{ url: string; shortCircuit?: boolean }>;

export function resolve(
  specifier: string,
  context: unknown,
  nextResolve: NextResolve,
): Promise<{ url: string; shortCircuit?: boolean }> {
  if (specifier === "react-native-svg") {
    return Promise.resolve({ shortCircuit: true, url: stubUrl });
  }
  if (
    specifier === "@react-native-picker/picker" ||
    specifier === "@react-native-picker/picker/dist/module/index.js"
  ) {
    return Promise.resolve({ shortCircuit: true, url: pickerStubUrl });
  }
  if (specifier.endsWith(".jpg")) {
    return Promise.resolve({ shortCircuit: true, url: storyImageStubUrl });
  }
  return nextResolve(specifier, context);
}
