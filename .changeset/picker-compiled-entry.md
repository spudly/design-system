---
"@spudly/ui": patch
---

Fix a regression that broke host web test suites and builds on @spudly/ui 16.2.0 with `SyntaxError: Unexpected token 'typeof'`: SelectField's platform split imported the native picker through the bare `@react-native-picker/picker` specifier, whose react-native entry is Flow-typed source and whose CommonJS entry requires react-native's Flow-typed entry, so hosts loading the package graph through Node or a web bundler could not parse it. SelectField now reaches the picker through its compiled ESM entry (`@react-native-picker/picker/dist/module/index.js`, via the new internal `nativePicker` module), which is plain JavaScript with platform variants — no host-side alias is needed for the picker anymore. No component behavior or API changes.
