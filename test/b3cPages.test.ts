/**
 * Contract tests for the #126 (B3c) page batch: Eciperay's
 * account, auth, and remaining flows.
 *
 * The security rule for this batch (issue #126): auth/profile
 * secrets and token handling are business logic and stay
 * app-side — DS pages receive display state and callbacks
 * only.
 *
 * Converted from source scans to runtime checks in #981:
 * - Every page is asserted as an export of its built page
 *   module and of the built pages barrel's `.d.ts` surface
 *   (built-artifact reads, not source reads).
 * - The prop-boundary pins (bare submit intents, href-form
 *   cross-links, no token prop on the reset page/form, the
 *   ProfilePage section data props, AiSessionPage's
 *   view-model session, HomePage's removed render slot,
 *   TagsPage's palette and edit-draft props, FeedbackPage's
 *   submitDisabled) are asserted on the built `.d.ts`
 *   surfaces, where the declarations ship.
 * - The rendered contracts are pinned by rendering against
 *   the built output: PasswordField masks its input on web
 *   (type="password"), the auth forms render their
 *   cross-links as real anchors carrying the href props, the
 *   SignUpForm footer link is a centered anchor, ProfilePage
 *   composes its section views in the app view's order (on
 *   the element tree it returns), AccessTokensPanel renders
 *   its rows through TokenRow, TagsPage's inline editor
 *   offers its named Edit/Save actions, and FeedbackPage's
 *   fields carry their accessible names with submit disabled
 *   by the host's validation boolean.
 *
 * Deleted in the conversion (not runtime-observable):
 * - The "no app imports / no data layer" source scans and
 *   the no-lineHeight scan: import shape is enforced by the
 *   TypeScript build and the repo's lint rules; a
 *   font-size-derived lineHeight is pinned at the token /
 *   font-config level by test/glyphLineHeight.test.ts.
 * - The auth shell `variant="auth"` composition pins and
 *   the pages-render-no-fields import pins: shell/layout
 *   composition is not rendered output (the auth pages'
 *   rendered fields and buttons are pinned in
 *   test/authForms.test.ts).
 * - ImportTextPage's local-state implementation pins (the
 *   useState seed): local state is not observable from a
 *   single render; its submit contract is pinned in
 *   test/importPagesParity.test.ts.
 *
 * Runtime assertions run against the built output: `npm run
 * build` first (the `test` script does both).
 *
 * Fix note (#981 follow-up): the FeedbackPage render unescapes
 * the &#x27; apostrophe entity, because the voice message
 * label's accessible name contains a real apostrophe that the
 * SSR serializer escapes in attribute values.
 */
import "./registerSvgStub.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import type { ReactNode } from "react";

import { loadInternalDist } from "./internalDist.js";
import { renderSsr } from "./ssrRuntime.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const readDist = (rel: string) => readFileSync(join(root, "dist", rel), "utf8");
const pageTypes = (name: string) => readDist(`pages/eciperay/${name}.d.ts`);

type TestComponent = import("react").ComponentType<Record<string, unknown>>;
type TestElement = { type: unknown; props: Record<string, unknown> };
type PageFn = (props: Record<string, unknown>) => TestElement;

const B3C_PAGES = [
  "SignInPage",
  "SignUpPage",
  "ForgotPasswordPage",
  "ResetPasswordPage",
  "ProfilePage",
  "ImportTextPage",
  "ImportUrlPage",
  "ImportImagePage",
  "ImportReviewPage",
  "HomePage",
  "TagsPage",
  "FeedbackPage",
  "AddRecipeMenuPage",
  "AiSessionPage",
];

const noop = () => {
  /* noop */
};
const NAV_PRESS = /onSignUpPress|onForgotPasswordPress|onSignInPress|onBackPress/;

/** Sets each named callback prop on `props` to the shared noop; returns `props`. */
function noops(props: Record<string, unknown>, names: string[]) {
  for (const name of names) props[name] = noop;
  return props;
}

let distPromise:
  Promise<{ h: typeof import("react").createElement; dist: Record<string, unknown> }> | undefined;
function loadDist() {
  distPromise ??= (async () => {
    const { createElement } = await import("react");
    const dist: Record<string, unknown> = await loadInternalDist();
    return { h: createElement, dist };
  })();
  return distPromise;
}

async function loadPage(name: string) {
  const module = (await import(`../dist/pages/eciperay/${name}.js`)) as Record<string, unknown>;
  return module[name];
}

const render = (element: ReactNode) => renderSsr(element, { voice: true, stripStyle: true });

void test("every B3c page is exported from the built pages barrel and its own module", async () => {
  const barrel = readDist("pages/index.d.ts");
  for (const name of B3C_PAGES) {
    const re = new RegExp(String.raw`\b${name}\b`);
    assert.match(barrel, re, `${name} is in the built pages barrel`);
    assert.equal(
      typeof (await loadPage(name)),
      "function",
      `${name} exported from its built module`,
    );
  }
});

void test("auth pages report bare intents and take their cross-links as hrefs (#248)", () => {
  for (const name of ["SignInPage", "SignUpPage", "ForgotPasswordPage", "ResetPasswordPage"]) {
    const types = pageTypes(name);
    assert.match(types, /onSubmit: \(\) => void/, `${name} submits a bare intent`);
    assert.doesNotMatch(types, NAV_PRESS, `${name} keeps no navigation press callback (#248)`);
  }
  const signInTypes = pageTypes("SignInPage");
  assert.match(signInTypes, /signUpHref\?: string/, "SignInPage takes signUpHref");
  assert.match(signInTypes, /forgotPasswordHref\?: string/, "SignInPage takes forgotPasswordHref");
  assert.match(pageTypes("SignUpPage"), /signInHref\?: string/, "SignUpPage takes signInHref");
  assert.match(
    pageTypes("ForgotPasswordPage"),
    /signInHref\?: string/,
    "ForgotPasswordPage takes signInHref",
  );
});

void test("the reset token never crosses the DS boundary, not even as a prop", () => {
  assert.doesNotMatch(pageTypes("ResetPasswordPage"), /\btoken\??:/);
  assert.doesNotMatch(readDist("views/eciperay/ResetPasswordForm.d.ts"), /\btoken\??:/);
});

void test("PasswordField masks the password on web (type=password)", async () => {
  const { h, dist } = await loadDist();
  const PasswordField = dist.PasswordField as TestComponent;
  const props = noops({ label: "Password", value: "hunter2" }, ["onChangeText"]);
  Object.assign(props, { showPasswordLabel: "Show password", hidePasswordLabel: "Hide password" });
  const html = await render(h(PasswordField, props));
  assert.ok(html.includes('type="password"'), "the password input is masked on web");
});

void test("auth cross-links render their href destinations in the forms (#248)", async () => {
  const { h, dist } = await loadDist();
  const SignInForm = dist.SignInForm as TestComponent;
  const signInProps: Record<string, unknown> = { email: "", password: "" };
  Object.assign(signInProps, { signUpHref: "/sign-up", forgotPasswordHref: "/forgot-password" });
  noops(signInProps, ["onEmailChange", "onPasswordChange", "onSubmit"]);
  const html = await render(h(SignInForm, signInProps));
  assert.ok(html.includes('href="/sign-up"'), "the create-account link carries its href");
  assert.ok(html.includes('href="/forgot-password"'), "the forgot-password link carries its href");
  const ForgotPasswordForm = dist.ForgotPasswordForm as TestComponent;
  const forgotProps = noops({ email: "", signInHref: "/sign-in" }, ["onEmailChange", "onSubmit"]);
  const forgot = await render(h(ForgotPasswordForm, forgotProps));
  assert.ok(forgot.includes('href="/sign-in"'), "the back-to-sign-in link carries its href");
});

void test("SignUpForm's sign-in footer link renders as a centered anchor (eciperay#294)", async () => {
  const { h, dist } = await loadDist();
  const SignUpForm = dist.SignUpForm as TestComponent;
  const props = { displayName: "", email: "", password: "", signInHref: "/sign-in" };
  const handlers = ["onDisplayNameChange", "onEmailChange", "onPasswordChange", "onSubmit"];
  const html = await renderSsr(h(SignUpForm, noops(props, handlers)), { voice: true });
  const anchor = /<a[^>]*href="\/sign-in"[^>]*>/.exec(html);
  assert.ok(anchor, "the sign-in footer renders as a link with its href (#248)");
  const centered = html.includes("text-align:center") || anchor[0].includes("textAlign");
  assert.ok(centered, "the footer block's alignment is centered like the legal notice above it");
});

void test("ProfilePage composes its sections from data props in the app view's order (#685)", async () => {
  const { dist } = await loadDist();
  const ProfilePage = (await loadPage("ProfilePage")) as PageFn;
  const goalKeys = ["calories", "proteinG", "carbsG", "fatG", "satietyScore"];
  const goals: Record<string, unknown> = {};
  for (const k of goalKeys) goals[`${k}Min`] = goals[`${k}Max`] = null;
  const nutritionGoals = { goals, onChange: noop, onSave: noop };
  const accessTokens: Record<string, unknown> = { tokens: [], tokenName: "", createdSecret: null };
  noops(accessTokens, ["onTokenNameChange", "onCreate", "onDismissSecret", "onRevoke"]);
  const exportPicker: Record<string, unknown> = { search: "", items: [], selectedIds: [] };
  noops(exportPicker, ["onSearchChange", "onToggle", "onSelectAll", "onClearSelection"]);
  const tree = ProfilePage({
    onSignOut: noop,
    subscription: { statusText: "Free plan" },
    nutritionGoals,
    accessTokens,
    feedbackPreferenceSection: { shortcutEnabled: false, onShortcutEnabledChange: noop },
    transfer: { exportPicker, onImportPress: noop },
    accountData: {},
  });
  const order: string[] = [];
  const watched = new Map<unknown, string>([
    [dist.SubscriptionView, "subscription"],
    [dist.NutritionGoalsForm, "nutritionGoals"],
    [dist.AccessTokensPanel, "accessTokens"],
    [dist.FeedbackPreferenceView, "feedback"],
    [dist.TransferRecipesView, "transfer"],
    [dist.AccountDataView, "accountData"],
  ]);
  const walk = (node: unknown): void => {
    if (node === null || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (const child of node) walk(child);
      return;
    }
    const element = node as TestElement;
    if ("type" in element && "props" in element) {
      const label = watched.get(element.type);
      if (label && !order.includes(label)) order.push(label);
      walk(element.props.children);
    }
  };
  walk(tree);
  const want = "subscription,nutritionGoals,accessTokens,feedback,transfer,accountData".split(",");
  assert.deepEqual(order, want, "sections render in the app view's order from their data props");
  const types = pageTypes("ProfilePage");
  const dataProps =
    "subscription?:,nutritionGoals?:,accessTokens?:,feedbackPreferenceSection?:".split(",");
  dataProps.push("transfer?:", "accountData?:", "legalLinks?:");
  for (const prop of dataProps) assert.ok(types.includes(prop), `${prop} is a data prop`);
  assert.doesNotMatch(types, /sectionsBeforeFeedback|sectionsAfterFeedback/, "no section slots");
  assert.doesNotMatch(types, /feedbackPreference\?: ReactNode/, "no feedback slot (#680)");
  assert.match(types, /onSignOut: \(\) => void/, "sign out is a bare intent");
});

void test("AccessTokensPanel renders display state only, via the DS TokenRow", async () => {
  const { h, dist } = await loadDist();
  const AccessTokensPanel = dist.AccessTokensPanel as TestComponent;
  const meta = "Created Oct 2, 2026 · Last used Oct 24, 2026";
  const token = { id: "token-1", name: "Claude Desktop", prefix: "ecp_9f2ka", metaLabel: meta };
  const props: Record<string, unknown> = { tokens: [token], tokenName: "", createdSecret: null };
  noops(props, ["onTokenNameChange", "onCreate", "onDismissSecret", "onRevoke"]);
  const html = await render(h(AccessTokensPanel, props));
  assert.ok(html.includes("Claude Desktop"), "the token row renders its display name");
  assert.ok(html.includes("ecp_9f2ka"), "the token row renders its non-secret prefix");
  assert.ok(html.includes(meta), "dates cross pre-formatted in the meta label");
  const types = readDist("views/eciperay/AccessTokensPanel.d.ts");
  assert.match(types, /onCreate: \(\) => void/, "create is a bare intent");
  assert.match(types, /onRevoke: \(id: string\) => void/, "revoke reports the id only");
});

void test("built type surfaces pin the remaining B3c prop boundaries", () => {
  const nutrition = readDist("views/eciperay/NutritionGoalsForm.d.ts");
  assert.match(nutrition, /onChange: \(goals: NutritionGoalsValues\) => void/);
  assert.match(nutrition, /number \| null/, "goal values are numbers or null");
  const review = pageTypes("ImportReviewPage");
  assert.match(review, /preview: RecipePreviewViewProps/, "the preview crosses as data");
  assert.doesNotMatch(review, /preview: ReactNode/, "no preview slot remains");
  const ai = pageTypes("AiSessionPage");
  assert.doesNotMatch(ai, /TweakAiPhase|AiSessionFlowApi|flowApi/, "no app API object crosses");
  assert.match(ai, /canRefine: boolean/, "the session crosses as a view-model");
  assert.match(ai, /canCancel: boolean/);
  assert.match(ai, /phaseLabel: string/);
  assert.match(ai, /preview\?: RecipePreviewViewProps/, "the preview is data (#684)");
  assert.match(ai, /onStart: \(prompt: string\) => void/);
  assert.match(ai, /onApprovePlan: \(\) => void/);
  assert.match(ai, /onFinalize: \(\) => void/);
  const home = pageTypes("HomePage");
  assert.match(home, /onLogCookPress\?: \(recipeId: string\) => void/);
  assert.doesNotMatch(home, /renderRecipeRow/, "the render slot is removed");
  assert.match(home, /emptyMessage: string/, "copy crosses as props");
});

void test("TagsPage takes its palette as a prop and supports inline rename through a controlled edit draft", async () => {
  const types = pageTypes("TagsPage");
  assert.match(types, /colorOptions: TagColorName\[\]/, "the palette crosses as tag color names");
  assert.match(types, /editingTagId\?: string \| null/);
  assert.match(types, /editName\?: string/);
  assert.match(types, /editColor\?: TagColorName/);
  assert.match(types, /onStartEdit\?: \(tag: TagsPageTag\) => void/);
  assert.match(types, /onEditNameChange\?: \(value: string\) => void/);
  assert.match(types, /onEditColorChange\?: \(value: TagColorName\) => void/);
  assert.match(types, /onSaveEdit\?: \(\) => TagsPageOperationResult/);
  assert.match(types, /onCancelEdit\?: \(\) => void/);
  const { h } = await loadDist();
  const TagsPage = (await loadPage("TagsPage")) as TestComponent;
  const tags = [
    { id: "tag-1", name: "Weeknight", color: "green" },
    { id: "tag-2", name: "Comfort food", color: "orange" },
  ];
  const props: Record<string, unknown> = { tags, name: "", color: "green" };
  Object.assign(props, { colorOptions: ["green", "orange", "blue"] });
  Object.assign(props, { editingTagId: "tag-2", editName: "Comfort food", editColor: "orange" });
  noops(props, ["onNameChange", "onColorChange", "onCreate", "onDelete", "onStartEdit"]);
  noops(props, ["onEditNameChange", "onEditColorChange", "onSaveEdit", "onCancelEdit"]);
  const html = await render(h(TagsPage, props));
  assert.ok(html.includes("Weeknight"), "the tag renders as a colored tag row");
  assert.ok(html.includes('aria-label="Edit tag Weeknight"'), "the row offers an Edit action");
  assert.ok(html.includes('aria-label="Save"'), "the inline editor offers a Save action");
});

void test("FeedbackPage is fully controlled; validation crosses as a boolean, and its fields carry explicit accessible names", async () => {
  const types = pageTypes("FeedbackPage");
  assert.match(types, /submitDisabled\?: boolean/, "validation crosses as a boolean");
  const { h } = await loadDist();
  const voiceFixtures = (await import("../dist/voice/fixtures.js")) as Record<string, unknown>;
  const voice = voiceFixtures.fixtureVoice as Record<string, Record<string, string>>;
  const FeedbackPage = (await loadPage("FeedbackPage")) as TestComponent;
  const props = { message: "", replyEmail: "", isBug: false, submitDisabled: true };
  noops(props, ["onMessageChange", "onReplyEmailChange", "onIsBugChange", "onSubmit"]);
  // The message label ("What's on your mind?") serializes its
  // apostrophe as &#x27; in the rendered attributes; the
  // accessible name itself carries the real apostrophe, so this
  // render unescapes it before the name checks below (#981 fix —
  // the raw-label substring check could never match the entity).
  const html = await renderSsr(h(FeedbackPage, props), {
    voice: true,
    stripStyle: true,
    unescapeApostrophes: true,
  });
  const fb = voice.feedbackPage;
  assert.ok(html.includes(`aria-label="${fb.messageLabel}"`), "message field's accessible name");
  assert.ok(
    html.includes(`aria-label="${fb.replyEmailLabel}"`),
    "reply-email field's accessible name",
  );
  assert.ok(
    html.includes('aria-disabled="true"'),
    "submit is disabled by the host's validation boolean",
  );
});
