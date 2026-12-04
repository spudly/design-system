const path = require("node:path");

const { getDefaultConfig } = require("expo/metro-config");
const { withStorybook } = require("@storybook/react-native/metro/withStorybook");

const projectRoot = __dirname;
const repoRoot = path.resolve(projectRoot, "../..");
const srcRoot = path.join(repoRoot, "src");

const config = getDefaultConfig(projectRoot);

// The stories and components under test live in the repo's src/,
// outside this app folder: watch the repo root so Metro can bundle
// them.
config.watchFolders = [repoRoot];
config.resolver.nodeModulesPaths = [path.resolve(projectRoot, "node_modules")];

const storybookConfig = withStorybook(config, {
  configPath: path.resolve(projectRoot, "./.rnstorybook"),
});

// The chained resolver that handles this bundle's two resolution
// hazards (relative ".js" requests rewritten to platform-variant
// sources — the #1023 picker split depends on that order — and
// bare imports from src/ bound to this app's node_modules tree)
// lives in ./metroResolver.js, split out so its behavior is
// exercised directly by test/pickerBundleGuard.test.ts instead of
// being pinned by a source scan of this file.
const { createResolveRequest } = require("./metroResolver.js");

const appOriginModule = path.join(projectRoot, "Storybook.tsx");
storybookConfig.resolver.resolveRequest = createResolveRequest({
  resolveRequest: storybookConfig.resolver.resolveRequest,
  srcRoot,
  appOriginModule,
});

module.exports = storybookConfig;
