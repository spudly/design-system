/**
 * Tests for useFieldA11y (#1032 tranche 9): the identity +
 * accessibility wiring (#587 phase 3) TextField and
 * TextAreaField share — a caller-supplied id wins, otherwise
 * React's useId supplies one; the error line's id is always
 * `<id>-error`; and the caller's accessibility props cross
 * through platformAccessibilityProps for the current platform.
 * The hook is driven through a probe component rendered with
 * react-dom/server; the platform expectation is read from
 * Tamagui's own isWeb flag, the same flag the translator
 * branches on.
 */
import assert from "node:assert/strict";
import { test } from "node:test";

type A11yResult = {
  a11yProps: Record<string, unknown>;
  id: string;
  errorId: string;
};

const a11yModule = (await import("../../../dist/views/shared/useFieldA11y.js")) as {
  useFieldA11y: (a11y: Record<string, unknown>, idProp?: string) => A11yResult;
};
const { isWeb } = (await import("tamagui")) as { isWeb: boolean };

async function captureA11y(a11y: Record<string, unknown>, idProp?: string): Promise<A11yResult> {
  const reactModule = await import("react");
  const React = reactModule.default;
  const { renderToString } = (await import("react-dom/server")) as {
    renderToString: (element: unknown) => string;
  };
  let captured: A11yResult | undefined;
  function Probe(): null {
    captured = a11yModule.useFieldA11y(a11y, idProp);
    return null;
  }
  renderToString(React.createElement(Probe));
  if (captured === undefined) throw new Error("the probe did not render");
  return captured;
}

void test("the hook is exported from the built views/shared module", () => {
  assert.equal(typeof a11yModule.useFieldA11y, "function");
});

void test("a caller-supplied id wins and the error id derives from it", async () => {
  const result = await captureA11y({}, "email-field");
  assert.equal(result.id, "email-field", "the field keeps the host's id");
  assert.equal(result.errorId, "email-field-error", "the error line's id is <id>-error");
  assert.deepEqual(result.a11yProps, {}, "no a11y input produces no a11y props");
});

void test("without an id prop the hook generates a non-empty id and derives its error id", async () => {
  const result = await captureA11y({});
  assert.equal(typeof result.id, "string");
  assert.ok(result.id.length > 0, "useId supplies the field's identity");
  assert.equal(result.errorId, `${result.id}-error`, "the derivation holds for generated ids too");
});

void test("the caller's a11y props are translated for the current platform", async () => {
  const result = await captureA11y(
    {
      accessibilityLabel: "Email address",
      accessibilityRole: "header",
      accessibilityHint: "We never share it",
    },
    "email",
  );
  if (isWeb) {
    assert.equal(
      result.a11yProps["aria-label"],
      "Email address",
      "web: the label becomes aria-label",
    );
    assert.equal(result.a11yProps.role, "heading", "web: the header role maps to heading");
    assert.ok(!("accessibilityLabel" in result.a11yProps), "web: no RN prop leaks to the DOM");
    assert.ok(
      !("accessibilityHint" in result.a11yProps),
      "web: the hint has no ARIA form and drops",
    );
  } else {
    assert.equal(
      result.a11yProps.accessibilityLabel,
      "Email address",
      "native: RN props pass through",
    );
    assert.equal(result.a11yProps.accessibilityRole, "header");
    assert.equal(result.a11yProps.accessibilityHint, "We never share it");
  }
});
