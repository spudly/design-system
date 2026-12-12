/**
 * Tests for TokenRow (#1032 tranche 6): one personal-access-token
 * row — name (with its revoked marker), mono prefix with an
 * ellipsis, meta line, and the danger Revoke action whose
 * presence and label follow revoked / revoking / onRevoke.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import type { ReactNode } from "react";

import "../../../test/registerSvgStub.js";
import { loadInternalDist } from "../../../test/internalDist.js";
import { readCode } from "../../../test/sourceRead.js";
import {
  loadSsrComponentRuntime,
  renderSsr,
  type SsrComponentRuntime,
} from "../../../test/ssrRuntime.js";

const code = readCode("src/widgets/data/TokenRow.tsx");

type TestComponent = (props: Record<string, unknown>) => ReactNode;
type Runtime = SsrComponentRuntime<{ TokenRow: TestComponent }>;
let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= loadSsrComponentRuntime((dist) => ({
    TokenRow: dist.TokenRow as TestComponent,
  }));
  return runtimePromise;
}
async function renderToHtml(element: ReactNode): Promise<string> {
  return renderSsr(element, { stripStyle: true });
}

void test("TokenRow is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.TokenRow, "function", "TokenRow must be exported");
});

void test("TokenRow's revoke action, revoked marker, and loading skeleton follow its props", () => {
  assert.match(code, /revoked \|\| !onRevoke \? null/, "a revoked token or a missing callback renders no action");
  assert.match(
    code,
    /\{revoking \? "Revoking…" : "Revoke"\}/,
    "an in-flight revoke relabels the action",
  );
  assert.match(code, /disabled=\{revoking\}/, "the revoke button disables while revoking");
  assert.match(code, /\{" \(Revoked\)"\}/, "a revoked token carries the (Revoked) marker");
  assert.match(code, /\{prefix\}…/, "the prefix renders with a trailing ellipsis");
  assert.match(code, /useLoadingScope\(loading\)/, "loading also honors an enclosing LoadingScope");
  assert.match(code, /accessibilityState: \{ busy: true \}/, "the loading row marks its region busy");
});

void describe("TokenRow SSR", () => {
  void test("renders name, prefixed ellipsis, meta, and a Revoke action", async () => {
    const { TokenRow } = await loadRuntime();
    const html = await renderToHtml(
      <TokenRow
        name="Claude Desktop"
        prefix="eci_pat_8f3k"
        metaLabel="Created Oct 2, 2026"
        onRevoke={() => null}
      />,
    );
    assert.ok(html.includes("Claude Desktop"), "the token name renders");
    assert.ok(html.includes("eci_pat_8f3k…"), "the prefix renders with its trailing ellipsis");
    assert.ok(html.includes("Created Oct 2, 2026"), "the meta line renders");
    assert.ok(html.includes("Revoke"), "the revoke action renders when a callback is given");
    assert.ok(!html.includes("(Revoked)"), "an active token carries no revoked marker");
  });
  void test("a revoked token shows its marker and no revoke action; a revoking token relabels it", async () => {
    const { TokenRow } = await loadRuntime();
    const revoked = await renderToHtml(
      <TokenRow
        name="Old laptop"
        prefix="eci_pat_9zx2"
        metaLabel="Created Sep 1, 2026"
        revoked={true}
        onRevoke={() => null}
      />,
    );
    assert.ok(revoked.includes("(Revoked)"), "the revoked marker renders");
    assert.ok(!revoked.includes(">Revoke<"), "a revoked token renders no revoke button");
    const revoking = await renderToHtml(
      <TokenRow
        name="Claude Desktop"
        prefix="eci_pat_8f3k"
        metaLabel="Created Oct 2, 2026"
        revoking={true}
        onRevoke={() => null}
      />,
    );
    assert.ok(revoking.includes("Revoking…"), "an in-flight revoke reads Revoking…");
  });
  void test("without a revoke callback no action renders, and loading hides the real values", async () => {
    const { TokenRow } = await loadRuntime();
    const noAction = await renderToHtml(
      <TokenRow name="Backup script" prefix="eci_pat_51qd" metaLabel="Never used" />,
    );
    assert.ok(!noAction.includes(">Revoke<"), "no callback, no revoke button");
    const loading = await renderToHtml(
      <TokenRow
        name="Claude Desktop"
        prefix="eci_pat_8f3k"
        metaLabel="Created Oct 2, 2026"
        onRevoke={() => null}
        loading={true}
      />,
    );
    assert.ok(!loading.includes("Claude Desktop"), "a loading row shows skeletons, not the real name");
    assert.ok(!loading.includes("eci_pat_8f3k"), "a loading row hides the real prefix");
  });
});
