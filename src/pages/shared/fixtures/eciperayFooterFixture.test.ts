/** Per-module test for eciperayFooterFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Link = { label: string; href: string };
type Footer = {
  brand: Link & { mark?: string };
  columns: { title: string; links: Link[] }[];
  storeLinks: (Link & { store: string })[];
  socialLinks: (Link & { icon: string })[];
};
const { eciperayFooterFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/eciperayFooterFixture.js"
)) as { eciperayFooterFixture: Footer };

void test("eciperayFooterFixture brand and columns pin the Eciperay footer shape", () => {
  assert.deepEqual(eciperayFooterFixture.brand, { label: "Eciperay", href: "/", mark: "eciperay" });
  assert.deepEqual(
    eciperayFooterFixture.columns.map((c) => c.title),
    ["Product", "Company", "Legal"],
  );
  assert.deepEqual(
    eciperayFooterFixture.columns[0]?.links.map((l) => l.href),
    ["/recipes", "/meal-plans", "/discover"],
  );
});

void test("eciperayFooterFixture Legal column carries the do-not-sell link (#408)", () => {
  const legal = eciperayFooterFixture.columns.find((c) => c.title === "Legal");
  assert.deepEqual(
    legal?.links.map((l) => l.label),
    ["Privacy Policy", "Terms of Service", "Do Not Sell or Share My Personal Information"],
  );
  assert.equal(legal?.links[2]?.href, "/do-not-sell-or-share");
});

void test("eciperayFooterFixture store and social links pin their kinds", () => {
  assert.deepEqual(
    eciperayFooterFixture.storeLinks.map((l) => l.store),
    ["app-store", "google-play"],
  );
  assert.deepEqual(
    eciperayFooterFixture.socialLinks.map((l) => l.icon),
    ["facebook", "instagram", "twitter"],
  );
  for (const col of eciperayFooterFixture.columns)
    for (const link of col.links) assert.ok(link.href.startsWith("/"), `${link.label} href drifted`);
});
