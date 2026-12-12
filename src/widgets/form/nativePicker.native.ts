/**
 * The native half of SelectField's picker platform split (#1023) —
 * the Metro/native counterpart of ./nativePicker.ts.
 *
 * Why this file exists: #1015 routed every resolver through the
 * picker's compiled ESM entry
 * (`@react-native-picker/picker/dist/module/index.js`) so Node and
 * web bundlers never parse the package's Flow-typed entry. That
 * fixed web, but it broke the React Native bundle: loading the
 * native component spec (`AndroidDropdownPickerNativeComponent.js`)
 * through the `dist/module` path bypasses the package's React
 * Native codegen integration, so codegen cannot find the component
 * config and Metro bundling fails with "Could not find component
 * config for native component" — a failure that only surfaced on
 * the release PR (#1021), because ordinary PRs never build the RN
 * bundle.
 *
 * Metro resolves a `.native` variant ahead of the plain module for
 * native platforms — in this repo's src bundle via the platform
 * extension order in apps/storybook-native/metro.config.js, and in the
 * compiled dist/ output for host apps via Metro's standard
 * platform-extension resolution on the emitted
 * `nativePicker.native.js`. So on native, the picker is imported
 * through the package's bare specifier, whose own entry carries
 * the codegen registration codegen needs. Node and web resolvers
 * never select `.native` files, so they keep ./nativePicker.ts and
 * its compiled-entry import — the #1014/#1015 fix is untouched
 * there.
 */
export { Picker } from "@react-native-picker/picker";
