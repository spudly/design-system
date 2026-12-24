/**
 * Tests for AuthFormSubmit (#1032 tranche 9): the shared auth
 * form tail — the form-level error alert above the primary
 * submit button — plus the EmailPasswordFormProps contract it
 * hosts for SignInForm/SignUpForm. The component is an
 * internal helper (NOT on its per-component view subpath), so it is loaded
 * from its built module directly and called directly: the
 * element tree it returns (alert slot, button props, press
 * wiring) is the rendered contract, inspected the DetailRow
 * way. The four forms' own behavior stays with their tests.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { loadInternalDist } from "../../../test/internalDist.js";
import { readRepoFile } from "../../../test/sourceRead.js";
import { createDistModuleLoader } from "../../../test/contentFormWidgetsSsr.js";

type SubmitElement = {
  props: {
    severity?: string;
    message?: string;
    variant?: string;
    disabled?: boolean;
    onPress?: () => void;
    accessibilityLabel?: string;
    children: unknown;
  };
};

type SubmitFn = (props: {
  error?: string | null;
  loading?: boolean;
  onSubmit: () => void;
  submitLabel: string;
}) => { props: { children: [SubmitElement | null, SubmitElement] } };

const loadModule = createDistModuleLoader("views/eciperay/AuthFormSubmit", (mod) => ({
  AuthFormSubmit: mod.AuthFormSubmit as SubmitFn,
}));

void test("AuthFormSubmit is an internal helper: absent from its per-component view subpath, present as its own module", async () => {
  const dist = await loadInternalDist();
  assert.equal(
    dist.AuthFormSubmit,
    undefined,
    "no barrel export — the forms compose it internally",
  );
  const { AuthFormSubmit } = await loadModule();
  assert.equal(typeof AuthFormSubmit, "function", "the built module carries the component");
});

void test("the built type surface declares the full EmailPasswordFormProps contract", () => {
  const types = readRepoFile("dist/views/eciperay/AuthFormSubmit.d.ts");
  for (const field of [
    "email: string;",
    "password: string;",
    "onEmailChange: (value: string) => void;",
    "onPasswordChange: (value: string) => void;",
    "loading?: boolean | undefined;",
    "AuthFormSubmitProps",
    "submitLabel: string;",
  ]) {
    assert.ok(types.includes(field), `the shared props declare ${field}`);
  }
});

void describe("AuthFormSubmit element tree", () => {
  void test("no error: the alert slot is empty and the submit button carries label, variant, and press wiring", async () => {
    const { AuthFormSubmit } = await loadModule();
    let presses = 0;
    const onSubmit = () => {
      presses += 1;
    };
    const tree = AuthFormSubmit({ onSubmit, submitLabel: "Sign in" });
    const [alert, button] = tree.props.children;
    assert.equal(alert, null, "no error, no alert above the button");
    assert.equal(button.props.variant, "primary", "the submit is the primary action");
    assert.equal(button.props.disabled, false, "not loading by default, so the button is enabled");
    assert.equal(button.props.accessibilityLabel, "Sign in", "the label is the accessible name");
    assert.equal(button.props.children, "Sign in", "the label is the visible text");
    button.props.onPress?.();
    assert.equal(presses, 1, "pressing the button fires the bare submit intent");
  });

  void test("an error renders as an error alert carrying the message, above the button", async () => {
    const { AuthFormSubmit } = await loadModule();
    const dist = await loadInternalDist();
    const tree = AuthFormSubmit({
      error: "That password is incorrect.",
      onSubmit: () => {},
      submitLabel: "Try again",
    });
    const [alert, button] = tree.props.children;
    assert.ok(alert, "the alert slot is filled when an error is set");
    assert.equal(
      (alert as unknown as { type: unknown }).type,
      dist.Alert,
      "the alert is the DS Alert",
    );
    assert.equal(alert.props.severity, "error", "the alert takes the error severity");
    assert.equal(
      alert.props.message,
      "That password is incorrect.",
      "the alert carries the error verbatim",
    );
    assert.equal(button.props.children, "Try again", "the button still renders under the alert");
  });

  void test("a null error shows no alert, and loading disables the button", async () => {
    const { AuthFormSubmit } = await loadModule();
    const tree = AuthFormSubmit({
      error: null,
      loading: true,
      onSubmit: () => {},
      submitLabel: "Signing in…",
    });
    const [alert, button] = tree.props.children;
    assert.equal(alert, null, "null is no error — no alert");
    assert.equal(
      button.props.disabled,
      true,
      "loading disables the submit so the form cannot submit twice",
    );
  });
});
