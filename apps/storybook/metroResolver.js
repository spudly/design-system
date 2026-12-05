const fs = require("node:fs");
const path = require("node:path");

// The chained Metro resolver for the on-device Storybook bundle,
// split out of metro.config.js (#1023 fix round) so its behavior
// can be exercised directly by test/pickerBundleGuard.test.ts —
// the guard used to pin this logic by reading metro.config.js
// source, which the repo's no-source-reads-in-tests rule forbids.
//
// Two resolution hazards, both handled by the returned resolver:
//
// 1. DS sources are authored as ESM with explicit ".js" specifiers
//    naming ".ts"/".tsx" files (Node-style resolution, which the
//    package build and web Storybook handle natively). Metro does
//    not map those, so a relative ".js" request is rewritten to
//    its source file when one exists. Platform variants come first
//    on native platforms: a "<name>.native.ts" (or
//    ".<platform>.ts") source beats the plain file, mirroring the
//    platform-extension resolution Metro applies to the compiled
//    dist/ output — the picker platform split (#1023:
//    nativePicker.native.ts vs nativePicker.ts) depends on this
//    order, because the plain rewrite would otherwise always land
//    on the non-native file and the bare-specifier native half
//    would never bundle.
//
// 2. The repo root has its own node_modules (web Storybook /
//    package build). Files under src/ would, by Metro's upward
//    walk, resolve react/tamagui from THAT tree while app files
//    resolve them from this app's tree — two Reacts in one bundle
//    breaks hooks and Tamagui context. So bare imports originating
//    in src/ are resolved as if they originated in this app,
//    binding the whole graph to the app's single tree (whose
//    versions are pinned to the library's lockfile: react,
//    tamagui, @tamagui/*).
function createResolveRequest({ resolveRequest, srcRoot, appOriginModule }) {
  return (context, moduleName, platform) => {
    const resolve = resolveRequest ?? context.resolveRequest;
    if (moduleName.startsWith(".") && moduleName.endsWith(".js")) {
      const base = path.resolve(
        path.dirname(context.originModulePath),
        moduleName.slice(0, -".js".length),
      );
      const exts =
        platform && platform !== "web"
          ? [`.${platform}.ts`, `.${platform}.tsx`, ".native.ts", ".native.tsx", ".ts", ".tsx"]
          : [".ts", ".tsx"];
      for (const ext of exts) {
        if (fs.existsSync(base + ext)) {
          return { type: "sourceFile", filePath: base + ext };
        }
      }
    }
    if (!moduleName.startsWith(".") && context.originModulePath.startsWith(srcRoot + path.sep)) {
      return resolve({ ...context, originModulePath: appOriginModule }, moduleName, platform);
    }
    return resolve(context, moduleName, platform);
  };
}

module.exports = { createResolveRequest };
