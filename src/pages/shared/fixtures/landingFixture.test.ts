/** Per-module test for landingFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Cta = { label: string; href: string };
type Feature = { title: string; description: string };
type Landing = {
  heroTitle: string;
  heroSubtitle: string;
  discoverCta: Cta;
  signUpCta: Cta;
  getAppCta: Cta;
  featureOne: Feature;
  featureTwo: Feature;
  featureThree: Feature;
};
const { landingFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/landingFixture.js"
)) as { landingFixture: Landing };

void test("landingFixture pins the hero copy and the three CTAs", () => {
  assert.equal(landingFixture.heroTitle, "Your recipes, organized and ready to cook");
  assert.deepEqual(
    [landingFixture.discoverCta, landingFixture.signUpCta, landingFixture.getAppCta],
    [
      { label: "Discover public recipes", href: "/discover" },
      { label: "Sign up free", href: "/signup" },
      { label: "Get the mobile app", href: "/get-the-app" },
    ],
  );
});

void test("landingFixture features run import, cook, share in order", () => {
  assert.deepEqual(
    [landingFixture.featureOne, landingFixture.featureTwo, landingFixture.featureThree].map(
      (f) => f.title,
    ),
    ["Import from anywhere", "Cook with confidence", "Share on your terms"],
  );
});
