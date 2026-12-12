/** Per-module test for legalPrivacyFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Span = { type: string; text?: string; label?: string; href?: string };
type Block = { type: string; spans?: Span[]; items?: Span[][] };
type Doc = {
  title: string;
  lastUpdated: string;
  brandLabel: string;
  signInHref: string;
  footer: unknown;
  sections: { title: string; blocks: Block[] }[];
};
const { legalPrivacyFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/legalPrivacyFixture.js"
)) as { legalPrivacyFixture: Doc };

void test("legalPrivacyFixture pins the privacy document header", () => {
  assert.equal(legalPrivacyFixture.title, "Privacy Policy");
  assert.equal(legalPrivacyFixture.lastUpdated, "July 22, 2026");
  assert.equal(legalPrivacyFixture.brandLabel, "Eciperay");
  assert.equal(legalPrivacyFixture.signInHref, "/login");
  assert.deepEqual(
    legalPrivacyFixture.sections.map((s) => s.title),
    ["Information we collect", "Search engines", "Contact us"],
  );
});

void test("legalPrivacyFixture collection section leads with a paragraph then a three-item list", () => {
  const first = legalPrivacyFixture.sections[0];
  assert.deepEqual(
    first?.blocks.map((b) => b.type),
    ["paragraph", "list"],
  );
  assert.equal(first?.blocks[1]?.items?.length, 3);
  assert.equal(first?.blocks[1]?.items?.[0]?.[0]?.text, "Account details.");
});

void test("legalPrivacyFixture reuses the legal footer and ends with the mailto contact span", async () => {
  const { legalFooterFixture } = (await import(
    "../../../../dist/pages/shared/fixtures/legalFooterFixture.js"
  )) as { legalFooterFixture: unknown };
  assert.equal(legalPrivacyFixture.footer, legalFooterFixture);
  const contact = legalPrivacyFixture.sections[2]?.blocks[0]?.spans ?? [];
  assert.deepEqual(contact[1], {
    type: "link",
    label: "legal@example.com",
    href: "mailto:legal@example.com",
  });
  const codeSpan = legalPrivacyFixture.sections[1]?.blocks[0]?.spans?.find((s) => s.type === "code");
  assert.equal(codeSpan?.text, "noindex");
});
