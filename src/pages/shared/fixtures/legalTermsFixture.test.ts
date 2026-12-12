/** Per-module test for legalTermsFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type Span = { type: string; text?: string; label?: string; href?: string };
type Block = { type: string; spans?: Span[]; items?: Span[][] };
type Doc = {
  title: string;
  lastUpdated: string;
  footer: unknown;
  sections: { title: string; blocks: Block[] }[];
};
const { legalTermsFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/legalTermsFixture.js"
)) as { legalTermsFixture: Doc };

void test("legalTermsFixture pins the terms document header and sections", () => {
  assert.equal(legalTermsFixture.title, "Terms of Service");
  assert.equal(legalTermsFixture.lastUpdated, "June 18, 2026");
  assert.deepEqual(
    legalTermsFixture.sections.map((s) => s.title),
    ["Using Eciperay", "Contact us"],
  );
});

void test("legalTermsFixture usage section is a paragraph plus a two-item list", () => {
  const first = legalTermsFixture.sections[0];
  assert.deepEqual(
    first?.blocks.map((b) => b.type),
    ["paragraph", "list"],
  );
  assert.deepEqual(
    first?.blocks[1]?.items?.map((item) => item[0]?.text),
    ["Your recipes stay yours.", "Be considerate."],
  );
});

void test("legalTermsFixture shares the legal footer with the privacy fixture", async () => {
  const { legalPrivacyFixture } = (await import(
    "../../../../dist/pages/shared/fixtures/legalPrivacyFixture.js"
  )) as { legalPrivacyFixture: Doc };
  assert.equal(legalTermsFixture.footer, legalPrivacyFixture.footer);
});
