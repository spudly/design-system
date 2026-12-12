/**
 * Tests for CreatedSecretPanel (#1032 tranche 8): the
 * show-once secret's amber warning panel — title, the secret
 * selectable in mono inside its surface box, the hint, and
 * the secondary dismiss action wired to onDismiss.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";
import { readCode } from "../../../test/sourceRead.js";
import {
  createSsrLoader,
  renderToHtmlWithVoice,
  type WidgetComponent as TestComponent,
} from "../../../test/contentFormWidgetsSsr.js";

const code = readCode("src/widgets/content/CreatedSecretPanel.tsx");

const loadRuntime = createSsrLoader((dist) => ({
  CreatedSecretPanel: dist.CreatedSecretPanel as TestComponent,
}));

const panelProps = {
  title: "Your new token",
  secret: "sk-live-1234567890",
  hint: "Copy it now — it won't be shown again.",
  doneLabel: "Done",
  onDismiss: () => {},
};

void test("CreatedSecretPanel is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.CreatedSecretPanel, "function", "CreatedSecretPanel must be exported");
});

void test("the panel owns the amber warning treatment and the selectable mono secret (source)", () => {
  assert.match(code, /borderColor=\{tokens\.colors\.warning\.warning4\}/, "the frame takes the warning border");
  assert.match(code, /backgroundColor=\{tokens\.colors\.warning\.warning1\}/, "the frame takes the warning fill");
  assert.match(code, /userSelect="text"/, "the secret is selectable so it can be copied");
  assert.match(
    code,
    /fontFamily: tokens\.typography\.fontFamily\.mono/,
    "the secret renders in the mono family",
  );
  assert.match(
    code,
    /<Button variant="secondary" onPress=\{onDismiss\}>/,
    "dismissal is a secondary Button wired to onDismiss",
  );
  assert.match(code, /color=\{tokens\.colors\.warning\.warning9\}/, "the hint takes the warning ink");
});

void describe("CreatedSecretPanel SSR", () => {
  void test("renders the title, secret, hint, and dismiss label", async () => {
    const { CreatedSecretPanel } = await loadRuntime();
    const html = await renderToHtmlWithVoice(<CreatedSecretPanel {...panelProps} />);
    for (const text of [panelProps.title, panelProps.secret, panelProps.hint, panelProps.doneLabel]) {
      assert.ok(html.includes(text), `${text} renders`);
    }
    assert.ok(
      html.indexOf(panelProps.title) < html.indexOf(panelProps.secret),
      "the title precedes the secret",
    );
    assert.ok(
      html.indexOf(panelProps.secret) < html.indexOf(panelProps.hint),
      "the hint follows the secret it warns about",
    );
  });
});
