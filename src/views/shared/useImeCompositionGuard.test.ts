/**
 * Tests for useImeCompositionGuard (#1032 tranche 9): the IME
 * composition guard (#562, shared #587 phase 2) TextField and
 * SearchField spread onto their inner inputs. The hook is
 * driven through a probe component rendered with
 * react-dom/server and the returned guard's handlers are
 * invoked directly with sentinel events: the caller's
 * composition handlers always fire, submit-editing forwards
 * when no composition has run, and — on web, read from
 * Tamagui's own isWeb flag — submit-editing is held while a
 * composition is active and inside the post-composition grace
 * window (Safari fires compositionend before the confirming
 * Enter keydown). On native the guard never holds a submit.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

type GuardInput = {
  onCompositionStart?: (event: unknown) => void;
  onCompositionEnd?: (event: unknown) => void;
  onSubmitEditing?: (event: unknown) => void;
};

type GuardResult = {
  handleCompositionStart: (event: unknown) => void;
  handleCompositionEnd: (event: unknown) => void;
  handleSubmitEditing: (event: unknown) => void;
  submitEditingProps: Record<string, unknown>;
  compositionProps: Record<string, unknown>;
};

const guardModule = (await import("../../../dist/views/shared/useImeCompositionGuard.js")) as {
  useImeCompositionGuard: (guard: GuardInput) => GuardResult;
};
const { isWeb } = (await import("tamagui")) as { isWeb: boolean };

async function captureGuard(guard: GuardInput): Promise<GuardResult> {
  const reactModule = await import("react");
  const React = reactModule.default;
  const { renderToString } = (await import("react-dom/server")) as {
    renderToString: (element: unknown) => string;
  };
  let captured: GuardResult | undefined;
  function Probe(): null {
    captured = guardModule.useImeCompositionGuard(guard);
    return null;
  }
  renderToString(React.createElement(Probe));
  if (captured === undefined) throw new Error("the probe did not render");
  return captured;
}

void test("the hook is exported from the built views/shared module", () => {
  assert.equal(typeof guardModule.useImeCompositionGuard, "function");
});

void test("the spread pair: submit props exist only when the caller supplied a submit handler", async () => {
  const withSubmit = await captureGuard({ onSubmitEditing: () => {} });
  assert.equal(
    withSubmit.submitEditingProps.onSubmitEditing,
    withSubmit.handleSubmitEditing,
    "the guarded wrapper replaces the caller's submit handler in the spread",
  );
  const withoutSubmit = await captureGuard({});
  assert.deepEqual(
    withoutSubmit.submitEditingProps,
    {},
    "no caller submit handler, no submit prop in the spread",
  );
  for (const handler of ["handleCompositionStart", "handleCompositionEnd", "handleSubmitEditing"]) {
    assert.equal(
      typeof withSubmit[handler as keyof GuardResult],
      "function",
      `${handler} is returned`,
    );
  }
});

const compositionStart = () => {};
const compositionEnd = () => {};

void test("composition props are the tracking wrappers on web, the caller's own on native", async () => {
  const result = await captureGuard({
    onCompositionStart: compositionStart,
    onCompositionEnd: compositionEnd,
  });
  if (isWeb) {
    assert.equal(result.compositionProps.onCompositionStart, result.handleCompositionStart);
    assert.equal(result.compositionProps.onCompositionEnd, result.handleCompositionEnd);
  } else {
    assert.equal(
      result.compositionProps.onCompositionStart,
      compositionStart,
      "native forwards unchanged",
    );
    assert.equal(result.compositionProps.onCompositionEnd, compositionEnd);
  }
  const bare = await captureGuard({});
  if (isWeb) {
    assert.equal(typeof bare.compositionProps.onCompositionStart, "function", "web always tracks");
  } else {
    assert.deepEqual(
      bare.compositionProps,
      {},
      "native forwards nothing the caller did not supply",
    );
  }
});

void test("the caller's composition handlers always fire, with the event they were given", async () => {
  const seen: [string, unknown][] = [];
  const result = await captureGuard({
    onCompositionStart: (event) => {
      seen.push(["start", event]);
    },
    onCompositionEnd: (event) => {
      seen.push(["end", event]);
    },
  });
  const startEvent = { marker: "start-event" };
  const endEvent = { marker: "end-event" };
  result.handleCompositionStart(startEvent);
  result.handleCompositionEnd(endEvent);
  assert.deepEqual(seen, [
    ["start", startEvent],
    ["end", endEvent],
  ]);
});

void test("submit-editing forwards before any composition, then follows the composition gate", async () => {
  let submits = 0;
  const result = await captureGuard({
    onSubmitEditing: () => {
      submits += 1;
    },
  });
  result.handleSubmitEditing({ text: "plain enter" });
  assert.equal(submits, 1, "no composition has ended yet — the -Infinity stamp holds nothing");

  result.handleCompositionStart({ text: "" });
  result.handleSubmitEditing({ text: "confirming enter" });
  assert.equal(
    submits,
    isWeb ? 1 : 2,
    isWeb
      ? "web: a submit during an active composition is held"
      : "native: composition never holds a submit",
  );

  result.handleCompositionEnd({ text: "" });
  result.handleSubmitEditing({ text: "safari confirming enter" });
  assert.equal(
    submits,
    isWeb ? 1 : 3,
    isWeb
      ? "web: a submit inside the grace window after compositionend is still held"
      : "native: submits keep forwarding",
  );
});
