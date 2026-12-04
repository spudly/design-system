/**
 * Types for the picker's compiled ESM entry (#1014).
 *
 * @react-native-picker/picker publishes its declarations only for
 * the package root (its `types` field); the compiled
 * `dist/module/index.js` entry that ./nativePicker.ts imports has
 * no sibling declaration file. The compiled entry is built from
 * the same source as the root entry, so its exports carry the root
 * entry's types.
 */
declare module "@react-native-picker/picker/dist/module/index.js" {
  export * from "@react-native-picker/picker";
}
