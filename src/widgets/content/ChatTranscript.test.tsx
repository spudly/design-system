/**
 * Tests for ChatTranscript (#1032 tranche 8): the two-party
 * message bubbles — author label over body, messages in caller
 * order, own messages inset from the start side on the neutral
 * surface and the other party's inset from the end side on the
 * primary-subtle surface (the side split is pinned in source;
 * SSR cannot observe styled props).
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

const code = readCode("src/widgets/content/ChatTranscript.tsx");

const loadRuntime = createSsrLoader((dist) => ({
  ChatTranscript: dist.ChatTranscript as TestComponent,
}));

const messages = [
  { own: true, author: "You", content: "Dinner is at six." },
  { own: false, author: "Sam", content: "Bringing the salad." },
];

void test("ChatTranscript is exported from the built internal widgets barrel", async () => {
  const dist = await loadInternalDist();
  assert.equal(typeof dist.ChatTranscript, "function", "ChatTranscript must be exported");
});

void test("own and other messages take opposite insets and surfaces (source)", () => {
  assert.match(code, /message\.own\s+\? \{ paddingInlineStart: tokens\.spacing\[8\] \}/, "own messages inset from the start");
  assert.match(code, /: \{ paddingInlineEnd: tokens\.spacing\[8\] \}/, "the other party insets from the end");
  assert.match(
    code,
    /backgroundColor=\{message\.own \? tokens\.colors\.gray\.gray2 : "\$primarySubtle"\}/,
    "own bubbles take the neutral surface, the other party's the primary-subtle surface",
  );
  assert.match(code, /<Text variant="label">\{message\.author\}<\/Text>/, "the author label sits over the body");
  assert.match(
    code,
    /fontSize=\{tokens\.typography\.fontSize\.sm\} color=\{tokens\.colors\.gray\.gray9\}/,
    "the body renders small in muted gray",
  );
  assert.match(code, /<Col gap="m">/, "the transcript stacks with the medium rhythm");
});

void describe("ChatTranscript SSR", () => {
  void test("renders every message's author and body, in order", async () => {
    const { ChatTranscript } = await loadRuntime();
    const html = await renderToHtml(<ChatTranscript messages={messages} />);
    for (const text of ["You", "Dinner is at six.", "Sam", "Bringing the salad."]) {
      assert.ok(html.includes(text), `${text} renders`);
    }
    assert.ok(
      html.indexOf("Dinner is at six.") < html.indexOf("Bringing the salad."),
      "caller order is preserved",
    );
    assert.ok(html.indexOf("You") < html.indexOf("Dinner is at six."), "the label precedes its body");
  });

  void test("an empty transcript renders no bubbles", async () => {
    const { ChatTranscript } = await loadRuntime();
    const html = await renderToHtml(<ChatTranscript messages={[]} />);
    assert.ok(!html.includes("You"), "no author renders for an empty transcript");
  });
});
