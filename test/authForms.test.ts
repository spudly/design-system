/**
 * Contract tests for the #119 auth tranche: the auth pages'
 * embedded forms are extracted into form components
 * (SignInForm, SignUpForm, ForgotPasswordForm,
 * ResetPasswordForm — a form is a group of fields AND a way to
 * handle them, per Stephen's definition for #182), the profile
 * page's legal block is the LegalSection component, and the
 * de-emphasized auth links take TextLink's `muted` tone.
 *
 * Converted from source scans to runtime checks in #981:
 * - The forms and LegalSection are asserted as exports of the
 *   built internal dist surface (the former barrel-as-source
 *   checks), and the pages' composition of their forms is
 *   pinned by SSR-rendering each auth page against the built
 *   output and finding its form's fields and submit button in
 *   the rendered output.
 * - The prop-forwarding pins are pinned where they are
 *   observable: a value the page receives renders in its
 *   form's field (the controlled values cross), and the
 *   remaining per-prop declarations are asserted on the built
 *   pages' `.d.ts` surface (a built-artifact read, not a
 *   source read).
 * - emailError (#535) renders under the email field only: the
 *   SSR output carries it exactly once, wired as that field's
 *   error; ResetPasswordForm's built type surface carries no
 *   emailError at all.
 * - Each form's submit button is named for the label it
 *   renders in both states (idle / pending while loading).
 * - SignUpForm's footer order — submit, legal notice, sign-in
 *   link — is asserted on the rendered output's order.
 * - LegalSection renders its title as a level-2 heading over
 *   the host's links (its children).
 * - TextLink's muted tone: the tone prop is asserted on the
 *   built type surface, and the muted render's generated
 *   styles differ from the default tone's while an explicit
 *   color wins over the tone in the generated styles.
 *
 * Deleted in the conversion (not runtime-observable):
 * - The Col gap / no-local-form-stack pins and the
 *   no-data-layer import scans: layout rhythm is styled
 *   geometry, and import shape is enforced by the
 *   TypeScript build and the repo's lint rules, not a test.
 * - The bare-intent prop declarations as source text: the
 *   same declarations are asserted on the built `.d.ts`
 *   surface where they are part of this file's contract.
 *
 * Runtime assertions run against the built output: `npm run
 * build` first (the `test` script does both).
 */
import "./registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import type { ReactNode } from "react";

import { loadSsrCore, renderSsr } from "./ssrRuntime.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const readDist = (rel: string) => readFileSync(join(root, "dist", rel), "utf8");

type TestComponent = import("react").ComponentType<Record<string, unknown>>;
type FixtureVoice = Record<string, Record<string, string>>;
type Runtime = {
  h: typeof import("react").createElement;
  fixtureVoice: FixtureVoice;
  dist: Record<string, unknown>;
  SignInPage: TestComponent;
  SignUpPage: TestComponent;
  ForgotPasswordPage: TestComponent;
  ResetPasswordPage: TestComponent;
};

let runtimePromise: Promise<Runtime> | undefined;
function loadRuntime(): Promise<Runtime> {
  runtimePromise ??= (async () => {
    const { h, dist } = await loadSsrCore();
    const voiceFixtures = (await import("../dist/voice/fixtures.js")) as Record<string, unknown>;
    const pages: Record<string, unknown> = {};
    for (const name of ["SignInPage", "SignUpPage", "ForgotPasswordPage", "ResetPasswordPage"]) {
      Object.assign(pages, await import(`../dist/pages/eciperay/${name}.js`));
    }
    return {
      h,
      fixtureVoice: voiceFixtures.fixtureVoice as FixtureVoice,
      dist,
      SignInPage: pages.SignInPage as TestComponent,
      SignUpPage: pages.SignUpPage as TestComponent,
      ForgotPasswordPage: pages.ForgotPasswordPage as TestComponent,
      ResetPasswordPage: pages.ResetPasswordPage as TestComponent,
    };
  })();
  return runtimePromise;
}

const renderWithVoice = (element: ReactNode) =>
  renderSsr(element, { voice: true, stripStyle: true });
const renderFull = (element: ReactNode) => renderSsr(element, { voice: true });
const noop = () => {
  /* noop */
};

/** Controlled-field props: each value plus its `on<Field>Change` noop, and a bare `onSubmit`. */
function mkProps(values: Record<string, string>, extra: Record<string, unknown> = {}) {
  const props: Record<string, unknown> = { onSubmit: noop, ...extra };
  for (const [field, value] of Object.entries(values)) {
    props[field] = value;
    props[`on${field.charAt(0).toUpperCase()}${field.slice(1)}Change`] = noop;
  }
  return props;
}

const signInProps = mkProps({ email: "", password: "" });
const signUpProps = mkProps({ displayName: "", email: "", password: "" });
const forgotProps = mkProps({ email: "" });
const resetProps = mkProps({ password: "" });
const FORMS = ["SignInForm", "SignUpForm", "ForgotPasswordForm", "ResetPasswordForm"];

void test("the built dist exports the auth forms and LegalSection", async () => {
  const { dist } = await loadRuntime();
  for (const name of [...FORMS, "LegalSection"]) {
    assert.equal(typeof dist[name], "function", `${name} is exported from dist`);
  }
});

void test("the built type surface declares each form's bare submit intent", () => {
  // SignInForm/SignUpForm declare the shared EmailPasswordFormProps
  // (in the built AuthFormSubmit surface); the other forms declare
  // the intent in their own props.
  const shared = readDist("views/eciperay/AuthFormSubmit.d.ts");
  assert.match(shared, /onSubmit: \(\) => void/, "the shared form props submit a bare intent");
  assert.match(
    shared,
    /emailError\?: string \| null \| undefined/,
    "shared props declare emailError (#535)",
  );
  for (const form of ["ForgotPasswordForm", "ResetPasswordForm"]) {
    assert.match(
      readDist(`views/eciperay/${form}.d.ts`),
      /onSubmit: \(\) => void/,
      `${form} submits a bare intent`,
    );
  }
  const reset = readDist("views/eciperay/ResetPasswordForm.d.ts");
  assert.doesNotMatch(
    reset,
    /emailError/,
    "ResetPasswordForm has no email field and no emailError",
  );
});

const signInPageProps = mkProps(
  { email: "cook@example.com", password: "hunter2" },
  { signUpHref: "/sign-up", forgotPasswordHref: "/forgot-password" },
);
const signUpPageProps = mkProps(
  { displayName: "Sam Cook", email: "cook@example.com", password: "hunter2" },
  { signInHref: "/sign-in" },
);
const forgotPageProps = mkProps({ email: "cook@example.com" }, { signInHref: "/sign-in" });
const resetPageProps = mkProps({ password: "hunter2" });
const PAGE_CASES = [
  {
    page: "SignInPage",
    form: "SignInForm",
    voiceKey: "signInForm",
    fields: 2,
    props: signInPageProps,
  },
  {
    page: "SignUpPage",
    form: "SignUpForm",
    voiceKey: "signUpForm",
    fields: 3,
    props: signUpPageProps,
  },
  {
    page: "ForgotPasswordPage",
    form: "ForgotPasswordForm",
    voiceKey: "forgotPasswordForm",
    fields: 1,
    props: forgotPageProps,
  },
  {
    page: "ResetPasswordPage",
    form: "ResetPasswordForm",
    voiceKey: "resetPasswordForm",
    fields: 1,
    props: resetPageProps,
  },
] as const;

for (const { page, form, voiceKey, fields, props } of PAGE_CASES) {
  void test(`${page} composes ${form}: its fields and submit render from the page's props`, async () => {
    const runtime = await loadRuntime();
    const voice = runtime.fixtureVoice[voiceKey];
    const html = await renderWithVoice(runtime.h(runtime[page], { ...props }));
    assert.equal(
      (html.match(/<input[\s>]/g) ?? []).length,
      fields,
      `${page} renders ${form}'s ${fields} field(s) — the page renders no fields directly`,
    );
    assert.ok(
      html.includes(`aria-label="${voice.submitLabel}"`),
      `${page}'s submit button is ${form}'s, named for its label`,
    );
    if ("email" in props) {
      assert.ok(
        html.includes('value="cook@example.com"'),
        `${page} forwards its email value into ${form}'s field`,
      );
    }
  });
}

void test("the built page type surfaces declare the props each page forwards to its form", () => {
  const PAGE_FORM_PROPS: Record<string, string[]> = {
    SignInPage: ["signUpHref?: string", "forgotPasswordHref?: string"],
    SignUpPage: ["signInHref?: string", "legalNotice?: SignUpLegalNoticeSpan[]"],
    ForgotPasswordPage: ["signInHref?: string"],
    ResetPasswordPage: [],
  };
  for (const [page, declarations] of Object.entries(PAGE_FORM_PROPS)) {
    const types = readDist(`pages/eciperay/${page}.d.ts`);
    for (const declaration of declarations) {
      assert.ok(types.includes(declaration), `${page} declares ${declaration}`);
    }
    assert.match(types, /onSubmit: \(\) => void/, `${page} submits a bare intent`);
    assert.doesNotMatch(types, /\btoken\??:/, `${page} never takes a token prop`);
  }
});

void test("the email-bearing forms thread emailError to the email field only (#535)", async () => {
  const { h, dist } = await loadRuntime();
  const cases = [
    ["SignInForm", signInProps, "That email is not registered."],
    ["SignUpForm", signUpProps, "That email is already taken."],
    ["ForgotPasswordForm", forgotProps, "That email is not registered."],
  ] as const;
  for (const [form, props, emailError] of cases) {
    const Form = dist[form] as TestComponent;
    const html = await renderWithVoice(h(Form, { ...props, emailError }));
    assert.equal(
      html.split(emailError).length - 1,
      1,
      `${form} renders emailError exactly once (the email field only)`,
    );
    assert.ok(
      html.includes('aria-invalid="true"'),
      `${form} marks the email field invalid — the error is wired as a field error`,
    );
  }
});

void test("each form's submit button is named for the label it renders, in both states", async () => {
  const { h, dist, fixtureVoice } = await loadRuntime();
  const cases = [
    ["SignInForm", "signInForm", signInProps],
    ["SignUpForm", "signUpForm", signUpProps],
    ["ForgotPasswordForm", "forgotPasswordForm", forgotProps],
    ["ResetPasswordForm", "resetPasswordForm", resetProps],
  ] as const;
  for (const [form, voiceKey, props] of cases) {
    const Form = dist[form] as TestComponent;
    const voice = fixtureVoice[voiceKey];
    const idle = await renderWithVoice(h(Form, { ...props }));
    assert.ok(
      idle.includes(`aria-label="${voice.submitLabel}"`) && idle.includes(voice.submitLabel),
      `${form} names and renders its idle submit label`,
    );
    const pending = await renderWithVoice(h(Form, { ...props, loading: true }));
    assert.ok(
      pending.includes(`aria-label="${voice.submitPendingLabel}"`) &&
        pending.includes(voice.submitPendingLabel),
      `${form} names and renders its pending submit label while loading`,
    );
  }
});

void test("SignUpForm keeps the legal notice between submit and the sign-in link", async () => {
  const { h, dist, fixtureVoice } = await loadRuntime();
  const SignUpForm = dist.SignUpForm as TestComponent;
  const legalNotice = [{ type: "text", text: "By creating an account you agree to the terms." }];
  const props = mkProps(
    { displayName: "", email: "", password: "" },
    { signInHref: "/sign-in", legalNotice },
  );
  const html = await renderWithVoice(h(SignUpForm, props));
  const submitAt = html.indexOf(fixtureVoice.signUpForm.submitLabel);
  const noticeAt = html.indexOf("By creating an account you agree to the terms.");
  const linkAt = html.indexOf(fixtureVoice.signUpForm.signInLabel);
  assert.ok(submitAt !== -1 && noticeAt !== -1 && linkAt !== -1, "all three footer parts render");
  assert.ok(
    submitAt < noticeAt && noticeAt < linkAt,
    "footer order: submit, legal notice, sign-in link",
  );
  assert.ok(html.includes('href="/sign-in"'), "the sign-in link carries its href");
});

void test("LegalSection frames the host's links under its title as a level-2 heading", async () => {
  const { h, dist } = await loadRuntime();
  const LegalSection = dist.LegalSection as TestComponent;
  const TextLink = dist.TextLink as TestComponent;
  const links = [
    h(TextLink, { href: "/privacy" }, "Privacy Policy"),
    h(TextLink, { href: "/terms" }, "Terms of Service"),
  ];
  const html = await renderWithVoice(h(LegalSection, { title: "Legal" }, ...links));
  assert.ok(html.includes("Legal"), "the title renders");
  assert.ok(html.includes('role="heading"'), "the title carries heading semantics");
  assert.ok(html.includes('aria-level="2"'), "the title is a level-2 heading");
  assert.ok(
    html.includes('href="/privacy"') && html.includes("Privacy Policy"),
    "first link renders",
  );
  assert.ok(
    html.includes('href="/terms"') && html.includes("Terms of Service"),
    "second link renders",
  );
  assert.ok(
    html.indexOf("Legal") < html.indexOf("Privacy Policy"),
    "the links render under the title",
  );
});

void test("TextLink's muted tone takes the muted role, under an explicit color", async () => {
  const { h, dist } = await loadRuntime();
  const TextLink = dist.TextLink as TestComponent;
  const types = readDist("widgets/actions/TextLink.d.ts");
  assert.match(
    types,
    /tone\?: "default" \| "muted"/,
    "the tone prop is declared on the built surface",
  );
  const plain = await renderFull(h(TextLink, { href: "/forgot-password" }, "Forgot password?"));
  const muted = await renderFull(
    h(TextLink, { href: "/forgot-password", tone: "muted" }, "Forgot password?"),
  );
  assert.ok(muted.includes('href="/forgot-password"'), "the muted form still renders a real link");
  assert.notEqual(muted, plain, "the muted tone changes the link's generated styles");
  const explicit = await renderFull(
    h(TextLink, { href: "/forgot-password", tone: "muted", color: "#123456" }, "Forgot password?"),
  );
  assert.ok(explicit.includes("123456"), "an explicit color wins over the tone in the styles");
  assert.notEqual(explicit, muted, "the explicit color replaces the tone's styles");
});
