/**
 * Inert stand-in for @react-native-picker/picker, substituted by
 * the test harness (see ../registerSvgStub.ts) when the contract
 * tests run in plain Node.
 *
 * The real package's native entry reaches react-native's
 * Flow-typed entry, which plain Node cannot parse — the same
 * problem the react-native-svg stub solves. SelectField imports
 * Picker (via nativePicker.ts) for its native branch (#991); the
 * contract tests run
 * against the web build (isWeb is true under Node), assert
 * exports, source shape, and SSR markup, and never render the
 * native picker, so Picker and Picker.Item are components that
 * render nothing.
 */
const inert = () => null;

export const Picker = Object.assign(inert, { Item: inert });
