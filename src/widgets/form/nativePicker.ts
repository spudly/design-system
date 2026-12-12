/**
 * The native Picker for SelectField (#991), re-exported through
 * this module so the import specifier is the one deliberate choice
 * documented here — never the package's bare specifier (#1014).
 *
 * Why not `from "@react-native-picker/picker"`: the bare specifier
 * resolves to a different entry per resolver, and two of them are
 * unparseable outside Metro —
 *
 * - the package's `react-native` field points at its `js/` source,
 *   which is Flow-typed (`static MODE_DIALOG: typeof MODE_DIALOG`,
 *   `children?: typeof PickerItem`, …);
 * - its CommonJS `main` entry requires `react-native`, whose own
 *   entry is Flow-typed (`import typeof … from './index.js.flow'`).
 *
 * A host that loads this package's graph through Node or a web
 * bundler without a picker-specific alias — every host, until
 * 16.2.0, because the picker only entered the graph with
 * SelectField's platform split — dies on the first `typeof`:
 * `SyntaxError: Unexpected token 'typeof'`, every web test file,
 * no stack. (This repo's own contract tests meet the same chain
 * and stub the package out; hosts should not have to.)
 *
 * The compiled ESM entry below is plain JavaScript with platform
 * variants (`Picker.web.js`, `Picker.ios.js`, …) that bundler and
 * Metro extension resolution select between, and it is the entry
 * the package's own `module` field names — the same resolution
 * react-native-svg's hosts already rely on for that package's
 * `lib/module` entry. The value is re-exported under the bare
 * package's own type, so call sites keep the declared prop types
 * and the emitted declaration for this module names only the bare
 * specifier.
 *
 * Platform split (#1023): this module is the Node/web/default half
 * only. Loading the compiled entry under Metro broke the React
 * Native bundle — the native component spec
 * (`AndroidDropdownPickerNativeComponent.js`) reached through
 * `dist/module` bypasses the package's React Native codegen
 * integration, so codegen could not find the component config.
 * Metro therefore never resolves this file on native platforms:
 * ./nativePicker.native.ts, which re-exports the picker through
 * the bare specifier, is selected ahead of it (see that module and
 * apps/storybook-native/metro.config.js). Node and web resolvers never
 * select `.native` files, so the compiled-entry routing above is
 * unchanged exactly where #1014/#1015 needed it.
 */
import { Picker as CompiledPicker } from "@react-native-picker/picker/dist/module/index.js";
import type { Picker as PickerType } from "@react-native-picker/picker";

export const Picker: typeof PickerType = CompiledPicker;
