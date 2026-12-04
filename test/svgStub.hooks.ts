/**
 * Module customization hooks for the contract-test harness:
 * redirect the bare `react-native-svg` specifier to the inert stub
 * in ./stubs/, and `@react-native-picker/picker` to its stub
 * (SelectField's native branch imports it, #991 — its native entry
 * reaches the same unparseable react-native chain). Registered by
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
  if (specifier === "@react-native-picker/picker") {
    return Promise.resolve({ shortCircuit: true, url: pickerStubUrl });
  }
  return nextResolve(specifier, context);
}
