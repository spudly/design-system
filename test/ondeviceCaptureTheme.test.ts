/**
 * Contract test for the on-device capture theme override (#43, PR #91).
 *
 * The bug: the Android VR driver's `dark_*` captures rendered in
 * light mode — the dark baselines were byte-identical to the light
 * ones. Page stories pin their brand theme in their CSF meta
 * (`globals: { theme: "light_warmHarvest" }` / `"light_quietDawn"`)
 * so web Storybook / Chromatic render them in-brand by default, and
 * Storybook composes the globals a decorator receives as
 * `{ ...userGlobals, ...storyGlobals }` — story globals spread last,
 * so the driver's UPDATE_GLOBALS could never override the pin.
 *
 * The fix keeps the pins (web behavior unchanged) and routes the
 * capture deep link's theme around the globals channel:
 * `apps/storybook/captureTheme.ts` holds the override, App.tsx sets
 * it from the capture link, and the on-device preview decorator
 * prefers it over `context.globals.theme`.
 *
 * Converted in #981:
 * - The captureTheme module is a pure, import-free module, so it
 *   is EXECUTED here (through jiti, the same loader
 *   nativeStoryLinks.test.ts uses for apps/storybook modules) and
 *   its setter/getter contract is pinned behaviorally: unset reads
 *   as null, a set value reads back, and setting null clears it.
 *   The capture-mode flag pair that lives in the same module is
 *   pinned the same way.
 * - The premise (every page story still pins a `light_*` theme
 *   global) is now checked against the BUILT story modules: the
 *   compiled CSF files under dist/pages/<host>/ are imported and
 *   their meta `globals.theme` is read off the module object. If
 *   the pins are ever removed, this override becomes unnecessary
 *   and this test should be revisited, not just edited.
 * - DELETED: the source scans of apps/storybook/App.tsx (that it
 *   calls the setter from the capture link) and of
 *   apps/storybook/.rnstorybook/preview.tsx (that the decorator
 *   prefers the override over the theme global). That wiring
 *   lives in the Expo host app and the react-native preview,
 *   neither of which can execute in this Node suite; the
 *   behavioral proof is the CI visual-regression run comparing
 *   regenerated dark baselines, as this file's header has always
 *   noted.
 */
import "./registerSvgStub.js";
import "./registerReactNativeWideStub.js";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

import { createJiti } from "jiti";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

type CaptureThemeModule = {
  setCaptureThemeOverride: (theme: string | null) => void;
  getCaptureThemeOverride: () => string | null;
  setCaptureModeActive: (active: boolean) => void;
  isCaptureModeActive: () => boolean;
};

let modulePromise: Promise<CaptureThemeModule> | undefined;
function loadCaptureTheme(): Promise<CaptureThemeModule> {
  modulePromise ??= createJiti(import.meta.url).import<CaptureThemeModule>(
    join(root, "apps/storybook/captureTheme.ts"),
  );
  return modulePromise;
}

void test("capture theme override starts unset and round-trips through the setter/getter pair", async () => {
  const captureTheme = await loadCaptureTheme();
  assert.equal(typeof captureTheme.setCaptureThemeOverride, "function");
  assert.equal(typeof captureTheme.getCaptureThemeOverride, "function");
  assert.equal(captureTheme.getCaptureThemeOverride(), null, "no override before any set");
  captureTheme.setCaptureThemeOverride("dark_warmHarvest");
  assert.equal(captureTheme.getCaptureThemeOverride(), "dark_warmHarvest");
  captureTheme.setCaptureThemeOverride(null);
  assert.equal(captureTheme.getCaptureThemeOverride(), null, "setting null clears the override");
});

void test("capture-mode flag starts inactive and round-trips through its setter/getter pair", async () => {
  const captureTheme = await loadCaptureTheme();
  assert.equal(typeof captureTheme.setCaptureModeActive, "function");
  assert.equal(typeof captureTheme.isCaptureModeActive, "function");
  assert.equal(captureTheme.isCaptureModeActive(), false, "capture mode starts inactive");
  captureTheme.setCaptureModeActive(true);
  assert.equal(captureTheme.isCaptureModeActive(), true);
  captureTheme.setCaptureModeActive(false);
  assert.equal(captureTheme.isCaptureModeActive(), false);
});

type StoryModule = {
  default?: { globals?: { theme?: string } };
};

void test("premise: built page story modules pin a light theme global", async () => {
  const pagesDist = join(root, "dist", "pages");
  const hosts: [string, string][] = [
    ["eciperay", "light_warmHarvest"],
    ["memorize", "light_quietDawn"],
  ];
  for (const [host, theme] of hosts) {
    const storyFiles = readdirSync(join(pagesDist, host)).filter((f) => f.endsWith(".stories.js"));
    assert.ok(storyFiles.length > 0, `built page story files exist for ${host}`);
    for (const file of storyFiles) {
      const storyModule = (await import(
        pathToFileURL(join(pagesDist, host, file)).href
      )) as StoryModule;
      assert.equal(
        storyModule.default?.globals?.theme,
        theme,
        `${host}/${file} pins the ${theme} theme global`,
      );
    }
  }
});
