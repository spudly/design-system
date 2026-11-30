/**
 * Contract tests for the #119 auth tranche: the auth pages'
 * embedded forms are extracted into form components
 * (SignInForm, SignUpForm, ForgotPasswordForm,
 * ResetPasswordForm — a form is a group of fields AND a way to
 * handle them, per Stephen's definition for #182), the profile
 * page's legal block is the LegalSection component, and the
 * de-emphasized auth links take TextLink's `muted` tone.
 *
 * The pins:
 * - each form is exported from the views barrel and from
 *   the built dist, and each auth page composes its form unit
 *   (the page keeps its prop surface — the b3cPages pins hold
 *   the declarations);
 * - the forms compose the shared form stack — a Col at
 *   gap "m" since #746 eliminated the #119 FormStack wrapper —
 *   which owns the 12px field rhythm; no form defines a local
 *   form stack — and the pages render no fields directly;
 * - each form's submit button is named for the label it
 *   renders in both its idle and loading states;
 * - SignUpForm keeps the legalNotice copy data between the submit
 *   button and the sign-in link (the app view's order);
 * - LegalSection renders its title in the app profile screen's
 *   section-title treatment and frames the host's links as
 *   children;
 * - TextLink's muted tone is the theme's muted role on both
 *   link frames, and an explicit color still wins over it.
 */
import "./registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { loadInternalDist } from "./internalDist.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel: string) => readFileSync(join(root, rel), "utf8");

const FORMS = ["SignInForm", "SignUpForm", "ForgotPasswordForm", "ResetPasswordForm"];
const FORM_PAGES = {
  SignInForm: "SignInPage",
  SignUpForm: "SignUpPage",
  ForgotPasswordForm: "ForgotPasswordPage",
  ResetPasswordForm: "ResetPasswordPage",
};

void test("the auth forms and LegalSection are exported from their barrels", () => {
  const barrel = read("src/views/index.ts");
  for (const name of FORMS) {
    assert.match(barrel, new RegExp(String.raw`export \{ ${name},`), name);
  }
  // #698 tranche 4: LegalSection moved to src/widgets (it owns
  // its styling), so its barrel is the widgets barrel now.
  const widgetsBarrel = read("src/widgets/index.ts");
  assert.match(widgetsBarrel, /export \{ LegalSection,/, "LegalSection");
});

void test("the auth pages compose their form units and render no fields directly", () => {
  for (const [form, page] of Object.entries(FORM_PAGES)) {
    const pageSource = read(`src/pages/eciperay/${page}.tsx`);
    assert.match(pageSource, new RegExp(String.raw`<${form}\b`), `${page} composes ${form}`);
    assert.doesNotMatch(pageSource, /<TextField/, `${page} renders no field directly`);
    assert.doesNotMatch(
      pageSource,
      /from "tamagui"|from '@tamagui/,
      `${page} imports no layout primitives`,
    );
  }
});

void test("each form composes the shared Col form stack and owns its submit handling", () => {
  for (const form of FORMS) {
    const source = read(`src/views/eciperay/${form}.tsx`);
    assert.match(
      source,
      /import \{ Col \} from "\.\.\/\.\.\/widgets\/layout\/Col\.js";/,
      `${form} imports the shared Col`,
    );
    assert.match(source, /<Col gap="m">/, `${form} renders its sections in the Col form stack`);
    assert.doesNotMatch(
      source,
      /const StyledForm\b/,
      `${form} defines no local form stack (the Col gap owns the 12px field rhythm)`,
    );
    // SignInForm/SignUpForm declare the bare submit intent in
    // the shared EmailPasswordFormProps (#587 phase 3); the
    // other forms declare it in their own props.
    const intentSource =
      form === "SignInForm" || form === "SignUpForm"
        ? read("src/views/eciperay/AuthFormSubmit.tsx")
        : source;
    assert.match(intentSource, /onSubmit: \(\) => void/, `${form} submits a bare intent`);
    assert.doesNotMatch(
      source,
      /useMutation|useQuery|fetch\(|AsyncStorage/,
      `${form} reaches for no data layer`,
    );
  }
});

const PAGE_FORM_PROPS: Record<string, string[]> = {
  SignInPage: [
    "email={email}",
    "password={password}",
    "onEmailChange={onEmailChange}",
    "onPasswordChange={onPasswordChange}",
    "loading={loading}",
    "error={error}",
    "emailError={emailError}",
    "onSubmit={onSubmit}",
    "signUpHref={signUpHref}",
    "forgotPasswordHref={forgotPasswordHref}",
  ],
  SignUpPage: [
    "displayName={displayName}",
    "email={email}",
    "password={password}",
    "onDisplayNameChange={onDisplayNameChange}",
    "onEmailChange={onEmailChange}",
    "onPasswordChange={onPasswordChange}",
    "loading={loading}",
    "error={error}",
    "emailError={emailError}",
    "onSubmit={onSubmit}",
    "signInHref={signInHref}",
    "legalNotice={legalNotice}",
  ],
  ForgotPasswordPage: [
    "email={email}",
    "onEmailChange={onEmailChange}",
    "loading={loading}",
    "error={error}",
    "emailError={emailError}",
    "onSubmit={onSubmit}",
    "signInHref={signInHref}",
  ],
  ResetPasswordPage: [
    "password={password}",
    "onPasswordChange={onPasswordChange}",
    "loading={loading}",
    "error={error}",
    "onSubmit={onSubmit}",
  ],
};

void test("auth pages forward their props to their forms", () => {
  for (const [form, page] of Object.entries(FORM_PAGES)) {
    const pageSource = read(`src/pages/eciperay/${page}.tsx`);
    const invocation = new RegExp(String.raw`<${form}\b[\s\S]*?/>`).exec(pageSource);
    assert.ok(invocation, `${page} invokes ${form}`);
    for (const prop of PAGE_FORM_PROPS[page]) {
      assert.ok(invocation[0].includes(prop), `${page} forwards ${prop}`);
    }
  }
});

void test("the email-bearing forms thread emailError to the email field only (#535)", () => {
  for (const form of ["SignInForm", "SignUpForm", "ForgotPasswordForm"]) {
    const source = read(`src/views/eciperay/${form}.tsx`);
    // SignInForm/SignUpForm declare emailError in the shared
    // EmailPasswordFormProps (#587 phase 3); ForgotPasswordForm
    // declares it in its own props.
    const declarationSource =
      form === "SignInForm" || form === "SignUpForm"
        ? read("src/views/eciperay/AuthFormSubmit.tsx")
        : source;
    assert.ok(
      declarationSource.includes("emailError?: string | null | undefined;"),
      `${form} declares emailError`,
    );
    assert.ok(
      source.includes("{...(emailError ? { error: emailError } : {})}"),
      `${form} passes emailError to its email TextField`,
    );
    assert.equal(
      source.split("{...(emailError ? { error: emailError } : {})}").length - 1,
      1,
      `${form} threads emailError exactly once (the email field only)`,
    );
  }
  const reset = read("src/views/eciperay/ResetPasswordForm.tsx");
  assert.ok(
    !reset.includes("emailError"),
    "ResetPasswordForm has no email field and no emailError",
  );
});

void test("each form's submit button is named for the label it renders, in both states", () => {
  // The visible label swaps while loading; the accessible name
  // follows it (a static name would contradict the rendered
  // label on web, where the button's label forwards as its
  // aria-label). Since #539 tranche 2c the two labels are the
  // voice object's submit / submitPending slots, resolved once
  // into a single submitLabel const so the name and the text
  // cannot drift apart.
  const BUTTON_VOICE = {
    SignInForm: "signInForm",
    SignUpForm: "signUpForm",
    ForgotPasswordForm: "forgotPasswordForm",
    ResetPasswordForm: "resetPasswordForm",
  };
  for (const [form, voiceKey] of Object.entries(BUTTON_VOICE)) {
    const source = read(`src/views/eciperay/${form}.tsx`);
    assert.match(
      source.replaceAll(/\s+/g, " "),
      new RegExp(
        String.raw`const submitLabel = loading \? voice\.${voiceKey}\.submitPendingLabel : voice\.${voiceKey}\.submitLabel;`,
      ),
      `${form} resolves its submit label from the voice slots for the state it renders`,
    );
    // The button itself lives in the shared AuthFormSubmit tail
    // since the #587 phase-2 dedupe; the form passes its resolved
    // label in, and the shared tail names and renders the button
    // with that same label.
    assert.ok(
      source.includes("submitLabel={submitLabel}"),
      `${form} passes its resolved label to the shared AuthFormSubmit tail`,
    );
    const tail = read(`src/views/eciperay/AuthFormSubmit.tsx`);
    assert.ok(
      tail.includes("accessibilityLabel={submitLabel}"),
      `${form} names its submit button with the resolved label`,
    );
    assert.ok(
      tail.split("\n").some((line) => line.trim() === "{submitLabel}"),
      `${form} renders the same resolved label it is named by`,
    );
  }
});

void test("SignUpForm keeps the legal notice between submit and the sign-in link", () => {
  const source = read("src/views/eciperay/SignUpForm.tsx");
  const submitAt = source.indexOf("{submitLabel}");
  const noticeAt = source.indexOf("{legalNotice ? (");
  const linkAt = source.indexOf("{voice.signUpForm.signInLabel}");
  assert.ok(submitAt !== -1 && noticeAt !== -1 && linkAt !== -1, "all three footer parts render");
  assert.ok(
    submitAt < noticeAt && noticeAt < linkAt,
    "footer order: submit, legal notice, sign-in link",
  );
});

void test("LegalSection frames the host's links under its title in the app treatment", () => {
  const source = read("src/widgets/content/LegalSection.tsx");
  assert.match(source, /title: string/, "the title crosses as the host's copy");
  assert.match(source, /children: ReactNode/, "the links cross as children");
  assert.match(
    source,
    /fontSize: tokens\.typography\.fontSize\.lg/,
    "the title keeps the app section title's size",
  );
  assert.match(
    source,
    /fontWeight: tokens\.typography\.fontWeight\.semibold/,
    "the title keeps the app section title's weight",
  );
  assert.match(source, /<Col gap="m">/, "the block carries its 12px rhythm");
  assert.match(
    source,
    /color: "\$color"/,
    "the title inks with the theme's text color, not a fixed gray step (legible on dark themes)",
  );
  assert.match(
    source,
    /accessibilityRole: "header", "aria-level": 2/,
    "the title carries level-2 heading semantics, like the DS's other section titles",
  );
});

void test("TextLink's muted tone is the muted role on both frames, under an explicit color", () => {
  const source = read("src/widgets/actions/TextLink.tsx");
  assert.match(source, /tone\?: "default" \| "muted"/, "the tone prop is declared");
  assert.match(
    source,
    /const toneColor = tone === "muted" \? "\$textMuted" : "\$link";/,
    "the muted tone resolves to the theme's muted role; the default tone is the frames' link color",
  );
  assert.equal(
    (source.match(/color=\{toneColor\}\s*\{\.\.\.rest\}/g) ?? []).length,
    2,
    "both link frames take the tone color before the caller's props, so an explicit color still wins",
  );
});

void test("the built dist exports the auth forms and LegalSection", async () => {
  const dist: Record<string, unknown> = await loadInternalDist();
  for (const name of [...FORMS, "LegalSection"]) {
    assert.equal(typeof dist[name], "function", `${name} is exported from dist`);
  }
});
