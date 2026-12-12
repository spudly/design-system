/** Per-module test for accessTokensFixture (#1032 tranche 4). */
import assert from "node:assert/strict";
import { test } from "node:test";

type TokenRow = { id: string; name: string; prefix: string; metaLabel: string; revoked?: boolean };
const { accessTokensFixture } = (await import(
  "../../../../dist/pages/shared/fixtures/accessTokensFixture.js"
)) as { accessTokensFixture: { tokens: TokenRow[]; createdSecret: string } };

void test("accessTokensFixture carries three token rows with unique ids and ecp_ prefixes", () => {
  assert.equal(accessTokensFixture.tokens.length, 3);
  assert.deepEqual(
    accessTokensFixture.tokens.map((t) => t.id),
    ["token-1", "token-2", "token-3"],
  );
  for (const token of accessTokensFixture.tokens) {
    assert.ok(token.prefix.startsWith("ecp_"), `${token.id} prefix drifted`);
    assert.ok(token.metaLabel.startsWith("Created "), `${token.id} meta line drifted`);
  }
});

void test("accessTokensFixture marks only the old laptop token revoked and pins the example secret", () => {
  assert.deepEqual(
    accessTokensFixture.tokens.filter((t) => t.revoked).map((t) => t.name),
    ["Old laptop"],
  );
  assert.equal(accessTokensFixture.tokens[1]?.metaLabel, "Created Sep 14, 2026 \u00b7 Never used");
  assert.equal(accessTokensFixture.createdSecret, "ecp_example_000000000000000000000000");
});
