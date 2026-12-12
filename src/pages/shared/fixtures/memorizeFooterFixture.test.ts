/** Per-module test for memorizeFooterFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Link = { label: string; href: string };
type Footer = {
  brand: Link & { mark?: string };
  columns: { title: string; links: Link[] }[];
  storeLinks: (Link & { store: string })[];
  socialLinks: (Link & { icon: string })[];
};
const { memorizeFooterFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/memorizeFooterFixture.js"
)) as { memorizeFooterFixture: Footer };

void test("memorizeFooterFixture brand has no mark and pins the Memorizer columns", () => {
  assert.deepEqual(memorizeFooterFixture.brand, { label: "Memorize", href: "/" });
  assert.deepEqual(
    memorizeFooterFixture.columns.map((c) => [c.title, c.links.map((l) => l.href)]),
    [
      ["Product", ["/my-verses", "/search", "/review"]],
      ["Legal", ["/privacy", "/terms"]],
    ],
  );
});

void test("memorizeFooterFixture socials are YouTube and GitHub", () => {
  assert.deepEqual(
    memorizeFooterFixture.socialLinks.map((l) => [l.label, l.icon]),
    [
      ["Memorize on YouTube", "youtube"],
      ["Memorize on GitHub", "github"],
    ],
  );
  assert.deepEqual(
    memorizeFooterFixture.storeLinks.map((l) => l.store),
    ["app-store", "google-play"],
  );
});
