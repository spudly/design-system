/** Per-module test for eciperayInstallBannerFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Banner = { message: string; links: { label: string; href: string }[]; onDismiss: () => void };
const { eciperayInstallBannerFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/eciperayInstallBannerFixture.js"
)) as { eciperayInstallBannerFixture: Banner };

void test("eciperayInstallBannerFixture pins the app prompt copy", () => {
  assert.equal(
    eciperayInstallBannerFixture.message,
    "Get the Eciperay app for the best cooking experience.",
  );
});

void test("eciperayInstallBannerFixture carries both store links to /get-the-app and a noop dismiss", () => {
  assert.deepEqual(
    eciperayInstallBannerFixture.links.map((l) => [l.label, l.href]),
    [
      ["Download on the App Store", "/get-the-app"],
      ["Get it on Google Play", "/get-the-app"],
    ],
  );
  assert.doesNotThrow(() => {
    eciperayInstallBannerFixture.onDismiss();
  });
});
