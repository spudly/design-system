/* eslint-disable max-lines -- single component's story catalog is one cohesive demo unit; splitting it across files would scatter the stories Chromatic and reviewers browse together (#902 T4) */
import type { Meta, StoryObj } from "@storybook/react";

import { accessTokensFixture } from "../shared/fixtures/accessTokensFixture.js";
import { exportPickerFixture } from "../shared/fixtures/exportPickerFixture.js";
import { nutritionGoalsFixture } from "../shared/fixtures/nutritionGoalsFixture.js";
import { eciperayFooterFixture } from "../shared/fixtures/eciperayFooterFixture.js";

import { ProfilePage } from "./ProfilePage.js";

const meta: Meta<typeof ProfilePage> = {
  title: "Pages/Eciperay/ProfilePage",
  component: ProfilePage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;

const legalLinksFixture = [
  { label: "Terms of Service", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
];

const baseProps = {
  footer: eciperayFooterFixture,
  email: "cook@example.com",
  onSignOut: () => { /* noop */ },
  legalLinks: legalLinksFixture,
};

const nutritionGoalsSection = {
  goals: nutritionGoalsFixture,
  onChange: () => { /* noop */ },
  onSave: () => { /* noop */ },
};

const accessTokensSection = {
  tokens: accessTokensFixture.tokens,
  tokenName: "",
  onTokenNameChange: () => { /* noop */ },
  onCreate: () => { /* noop */ },
  createdSecret: null,
  onDismissSecret: () => { /* noop */ },
  onRevoke: () => { /* noop */ },
};

const feedbackPreferenceSectionFixture = {
  shortcutEnabled: true,
  onShortcutEnabledChange: () => { /* noop */ },
  consent: true,
  consentStatusText: "Analytics consent: Accepted",
  onAcceptConsent: () => { /* noop */ },
  onDeclineConsent: () => { /* noop */ },
  onWithdrawConsent: () => { /* noop */ },
  choicesHref: "/privacy/consent",
};

const subscriptionSection = {
  planLabel: "Plus plan",
  statusText: "Your Plus plan is active and renews on Dec 1, 2026.",
  onManage: () => { /* noop */ },
};

const authorDisplaySection = {
  settings: { displayName: "Jamie Cook", showOnPublicRecipes: true },
  onChange: () => { /* noop */ },
  onSave: () => { /* noop */ },
};

const familySharingSection = {
  grants: [
    {
      recipientUserId: "user-1",
      recipientEmail: "alex@example.com",
      recipientDisplayName: "Alex Cook",
      createdAt: "2026-10-02T12:00:00.000Z",
    },
  ],
  email: "",
  onEmailChange: () => { /* noop */ },
  onAdd: () => { /* noop */ },
  onRemove: () => { /* noop */ },
};

const accountDataSection = {
  onExportData: () => { /* noop */ },
  onDeleteAccount: () => { /* noop */ },
};

const showLessSection = {
  entries: [
    { sourceRecipeId: "recipe-1", title: "Spicy Tuna Casserole" },
    { sourceRecipeId: "recipe-2", title: "Liver and Onions" },
  ],
  onUndo: () => { /* noop */ },
};

const hiddenRecipesSection = {
  entries: [
    { recipeId: "recipe-3", title: "Mushroom Risotto" },
    { recipeId: "recipe-4", title: "Anchovy Pizza" },
  ],
  onUnhide: () => { /* noop */ },
};

const transferSection = {
  exportPicker: exportPickerFixture,
  onImportPress: () => { /* noop */ },
};


type Story = StoryObj<typeof ProfilePage>;

/**
 * The sections are data-driven: the nutrition goals, access
 * tokens, and feedback preference sections render from their
 * data props (their app containers feed them live data), and
 * the legal links cross as label + href data.
 */
export const WithSections: Story = {
  render: () => (
    <ProfilePage
      {...baseProps}
      tagsHref="/profile/tags"
      nutritionGoals={nutritionGoalsSection}
      accessTokens={accessTokensSection}
      feedbackPreferenceSection={feedbackPreferenceSectionFixture}
    />
  ),
};

export const Loading: Story = {
  // #874: the page-level loading state — every composed
  // section renders its skeleton and the email line is a
  // bone; no section data renders.
  render: () => (
    <ProfilePage
      {...baseProps}
      loading
      subscription={subscriptionSection}
      authorDisplay={authorDisplaySection}
      familySharing={familySharingSection}
      feedbackPreferenceSection={feedbackPreferenceSectionFixture}
      accountData={accountDataSection}
      nutritionGoals={nutritionGoalsSection}
      accessTokens={accessTokensSection}
    />
  ),
};

export const LoadError: Story = {
  // #987: the load-error state — the host passes only the
  // failure message and its retry callback; the error Alert
  // renders in place of the sections, and the static chrome
  // (title, Legal links, Sign Out) still renders.
  render: () => (
    <ProfilePage
      footer={eciperayFooterFixture}
      onSignOut={() => { /* noop */ }}
      errorMessage="Couldn't load your profile. Please try again."
      onRetry={() => { /* noop */ }}
      legalLinks={legalLinksFixture}
    />
  ),
};

export const WithCoverageSections: Story = {
  // The #438 Part 3 typed sections (subscription, feedback-preference,
  // transfer, account-data) plus the #511 nutrition-goals and
  // access-tokens sections, all rendered from their data props.
  render: () => (
    <ProfilePage
      {...baseProps}
      subscription={subscriptionSection}
      showLess={showLessSection}
      hiddenRecipes={hiddenRecipesSection}
      authorDisplay={authorDisplaySection}
      familySharing={familySharingSection}
      feedbackPreferenceSection={feedbackPreferenceSectionFixture}
      transfer={transferSection}
      accountData={accountDataSection}
      nutritionGoals={nutritionGoalsSection}
      accessTokens={accessTokensSection}
    />
  ),
};
