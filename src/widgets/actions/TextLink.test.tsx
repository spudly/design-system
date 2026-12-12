/**
 * Tests for TextLink (#1032 tranche 8): the inline semantic
 * link — one shared frame config (link color, medium weight,
 * underline) for both forms so they cannot drift; the href
 * form (#248) renders a real anchor with the link role and
 * needs no keyboard shim, while the callback form is made
 * focusable and Enter-activated on web. The muted tone swaps
 * the link ink for the muted text ink.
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

const code = readCode("src/widgets/actions/TextLink.tsx");

const loadRuntime = createSsrLoader((dist) => ({ TextLink: dist.TextLink as TestComponent }));

void test("TextLink is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.TextLink, "function", "TextLink must be exported");
});

void test("both forms share one frame config (source)", () => {
  assert.match(code, /const textLinkFrameConfig = \{/, "the frame config is declared once");
  assert.match(code, /color: "\$link",/, "the frame takes the link color");
  assert.match(code, /textDecorationLine: "underline",/, "links are underlined by default");
  assert.match(code, /fontWeight: tokens\.typography\.fontWeight\.medium/, "the frame is medium weight");
  assert.equal(
    code.split("...textLinkFrameConfig").length - 1,
    2,
    "both styled frames spread the shared config",
  );
  assert.match(code, /const toneColor = tone === "muted" \? "\$textMuted" : "\$link";/, "the muted tone swaps only the ink");
});

void test("the forms split on activation (source)", () => {
  assert.match(code, /accessibilityRole: accessibilityRole \?\? "link"/, "both forms default to the link role");
  assert.match(
    code,
    /<StyledTextAnchor \{\.\.\.a11yProps\} href=\{href\}/,
    "the href form renders the anchor frame carrying the href",
  );
  assert.match(code, /tabIndex=\{0\}/, "the callback form is a focus stop on web");
  assert.match(
    code,
    /if \(event\.key === "Enter"\) \{\s+event\.preventDefault\(\);\s+onPress\?\.\(\);/,
    "Enter alone activates the callback form — the link activation key",
  );
});

void describe("TextLink SSR", () => {
  void test("the href form renders a real anchor with the href and the link role", async () => {
    const { TextLink } = await loadRuntime();
    const html = await renderToHtml(<TextLink href="https://example.com/terms">Terms of use</TextLink>);
    assert.match(html, /<a [^>]*href="https:\/\/example\.com\/terms"/, "a real anchor carries the href");
    assert.ok(html.includes("Terms of use"), "the label renders");
    assert.match(html, /role="link"/, "the anchor carries the link role");
  });

  void test("the callback form renders its label as a focusable link", async () => {
    const { TextLink } = await loadRuntime();
    const html = await renderToHtml(<TextLink onPress={() => undefined}>Forgot password?</TextLink>);
    assert.ok(html.includes("Forgot password?"), "the label renders");
    assert.match(html, /role="link"/, "the callback form carries the link role");
    assert.ok(!html.includes("<a "), "the callback form renders no anchor");
  });

  void test("the muted tone renders the same link text", async () => {
    const { TextLink } = await loadRuntime();
    const html = await renderToHtml(
      <TextLink href="https://example.com/sign-in" tone="muted">
        Back to sign in
      </TextLink>,
    );
    assert.ok(html.includes("Back to sign in"), "the muted link renders its label");
    assert.ok(html.includes('href="https://example.com/sign-in"'), "the muted link keeps its href");
  });
});
