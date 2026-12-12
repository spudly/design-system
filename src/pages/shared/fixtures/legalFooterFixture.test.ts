/** Per-module test for legalFooterFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Link = { label: string; href: string };
type Footer = {
  brand: Link & { mark?: string };
  columns: { title: string; links: Link[] }[];
  storeLinks: (Link & { store: string })[];
  socialLinks: unknown[];
};
const { legalFooterFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/legalFooterFixture.js"
)) as { legalFooterFixture: Footer };

void test("legalFooterFixture is the single-column Legal footer", () => {
  assert.deepEqual(legalFooterFixture.brand, { label: "Eciperay", href: "/", mark: "eciperay" });
  assert.equal(legalFooterFixture.columns.length, 1);
  assert.deepEqual(
    legalFooterFixture.columns[0]?.links.map((l) => l.href),
    ["/privacy", "/terms", "/do-not-sell-or-share"],
  );
});

void test("legalFooterFixture carries both store links and no socials", () => {
  assert.deepEqual(
    legalFooterFixture.storeLinks.map((l) => l.store),
    ["app-store", "google-play"],
  );
  assert.deepEqual(legalFooterFixture.socialLinks, []);
});
