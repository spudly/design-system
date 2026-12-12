/**
 * Tests for OptionCard (#1032 tranche 8): the navigable card
 * with two mutually exclusive forms (#248) — the href form
 * renders a real anchor carrying the href on web with the
 * link role, the press form is a button-roled pressable; both
 * keep the 44px minimum height, the title/description stack,
 * and the trailing chevron.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";
import { readCode } from "../../../test/sourceRead.js";
import {
  createSsrLoader,
  renderToHtml,
  type WidgetComponent as TestComponent,
} from "../../../test/contentFormWidgetsSsr.js";

const code = readCode("src/widgets/content/OptionCard.tsx");

const loadRuntime = createSsrLoader((dist) => ({ OptionCard: dist.OptionCard as TestComponent }));

void test("OptionCard is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.OptionCard, "function", "OptionCard must be exported");
});

void test("the two forms split on href vs onPress with their roles and the 44px floor (source)", () => {
  assert.match(code, /accessibilityRole: accessibilityRole \?\? "link"/, "the href form defaults to the link role");
  assert.match(code, /accessibilityRole: accessibilityRole \?\? "button"/, "the press form defaults to the button role");
  assert.equal(code.split("minHeight={44}").length - 1, 3, "every rendered form keeps the 44px minimum");
  assert.match(code, /<LinkOverlay/, "the native href form stretches a LinkOverlay over the card");
  assert.match(
    code,
    /accessibilityLabel \?\? \(description \? `\$\{title\}, \$\{description\}` : title\)/,
    "the native overlay's name defaults to the composed title and description",
  );
  assert.match(code, /display="web:flex"/, "the web anchor is a block-level flex box, not inline text");
});

void describe("OptionCard SSR", () => {
  void test("the press form renders title, description, and the chevron", async () => {
    const { OptionCard } = await loadRuntime();
    const html = await renderToHtml(
      <OptionCard title="Manual entry" description="Type the recipe in yourself" onPress={() => undefined} />,
    );
    assert.ok(html.includes("Manual entry"), "the title renders");
    assert.ok(html.includes("Type the recipe in yourself"), "the description renders");
    assert.ok(html.includes("›"), "the navigation chevron renders");
    assert.match(html, /role="button"/, "the press form carries the button role on web");
  });

  void test("the press form without a description renders the title alone", async () => {
    const { OptionCard } = await loadRuntime();
    const html = await renderToHtml(<OptionCard title="Scan a label" onPress={() => undefined} />);
    assert.ok(html.includes("Scan a label"), "the title renders");
    assert.ok(html.includes("›"), "the chevron still signals navigation");
  });

  void test("the href form renders a real anchor carrying the href, with the link role", async () => {
    const { OptionCard } = await loadRuntime();
    const html = await renderToHtml(
      <OptionCard title="Import from URL" description="Paste a link" href="https://example.com/import" />,
    );
    assert.match(html, /<a [^>]*href="https:\/\/example\.com\/import"/, "a real anchor carries the href");
    assert.match(html, /role="link"/, "the anchor carries the link role");
    assert.ok(html.includes("Import from URL"), "the title renders inside the anchor");
  });
});
