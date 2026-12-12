/**
 * Tests for applyPageBackgroundToBody (#1032 tranche 7): the
 * DS's owned seam for painting the page background on the
 * document body itself — it sets the body's background color
 * and returns a function restoring the previous value; outside
 * a DOM (SSR, native) it is a no-op.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

type ApplyPageBackground = (color: string) => () => void;

async function loadApply(): Promise<ApplyPageBackground> {
  const mod = (await import("../../../dist/widgets/layout/pageBodyBackground.js")) as Record<string, unknown>;
  return mod.applyPageBackgroundToBody as ApplyPageBackground;
}

type FakeDocument = { body: { style: { backgroundColor: string } } };

function installFakeBody(backgroundColor: string): FakeDocument["body"] {
  const body = { style: { backgroundColor } };
  (globalThis as { document?: FakeDocument }).document = { body };
  return body;
}

function removeFakeDocument(): void {
  delete (globalThis as { document?: FakeDocument }).document;
}

void test("the built module exports applyPageBackgroundToBody as a function", async () => {
  assert.equal(typeof (await loadApply()), "function", "applyPageBackgroundToBody must be exported");
});

void describe("applyPageBackgroundToBody without a DOM", () => {
  void test("returns a restore function that is a safe no-op", async () => {
    removeFakeDocument();
    const apply = await loadApply();
    const restore = apply("#123456");
    assert.equal(typeof restore, "function", "a restore function is returned even with no DOM");
    restore();
  });
  void test("a document without a body is also a no-op", async () => {
    (globalThis as { document?: unknown }).document = {};
    try {
      const apply = await loadApply();
      const restore = apply("#123456");
      restore();
    } finally {
      removeFakeDocument();
    }
  });
});

void describe("applyPageBackgroundToBody with a body", () => {
  void test("paints the body and the restore function puts the previous color back", async () => {
    const body = installFakeBody("rgb(1, 2, 3)");
    try {
      const apply = await loadApply();
      const restore = apply("#fafafa");
      assert.equal(body.style.backgroundColor, "#fafafa", "the body takes the page background color");
      restore();
      assert.equal(body.style.backgroundColor, "rgb(1, 2, 3)", "restore returns the previous value");
    } finally {
      removeFakeDocument();
    }
  });
  void test("restoring after a second paint returns that paint's predecessor", async () => {
    const body = installFakeBody("");
    try {
      const apply = await loadApply();
      const restoreFirst = apply("#111111");
      const restoreSecond = apply("#222222");
      assert.equal(body.style.backgroundColor, "#222222", "the second paint wins while active");
      restoreSecond();
      assert.equal(body.style.backgroundColor, "#111111", "the second restore returns the first paint");
      restoreFirst();
      assert.equal(body.style.backgroundColor, "", "the first restore returns the original value");
    } finally {
      removeFakeDocument();
    }
  });
});
