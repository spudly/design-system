import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { accessTokensFixture } from "../../pages/shared/fixtures/accessTokensFixture.js";
import { StoryFrame, StoryLoadingOverlay } from "../shared/storyFrame.js";

import { AccessTokensPanel } from "./AccessTokensPanel.js";

const meta: Meta<typeof AccessTokensPanel> = {
  title: "Views/Eciperay/AccessTokensPanel",
  component: AccessTokensPanel,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof AccessTokensPanel>;

type PanelProps = ComponentProps<typeof AccessTokensPanel>;

const basePanel: PanelProps = {
  tokens: accessTokensFixture.tokens,
  tokenName: "",
  onTokenNameChange: () => { /* noop */ },
  onCreate: () => { /* noop */ },
  createdSecret: null,
  onDismissSecret: () => { /* noop */ },
  onRevoke: () => { /* noop */ },
};

function panelStory(extra?: Partial<PanelProps>): Story {
  return {
    render: () => (
      <StoryFrame variant="phone">
        <AccessTokensPanel {...basePanel} {...extra} />
      </StoryFrame>
    ),
  };
}

export const WithTokens: Story = panelStory({ tokenName: "Kitchen tablet" });

export const Loading: Story = panelStory({ loading: true });

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <StoryFrame variant="phone">
      <StoryLoadingOverlay
        overlay={<AccessTokensPanel {...basePanel} tokenName="Kitchen tablet" loading />}
      >
        <AccessTokensPanel {...basePanel} tokenName="Kitchen tablet" />
      </StoryLoadingOverlay>
    </StoryFrame>
  ),
};

export const SecretJustCreated: Story = panelStory({
  createdSecret: accessTokensFixture.createdSecret,
});

export const PlanNotice: Story = panelStory({
  tokens: accessTokensFixture.tokens.slice(0, 1),
  planNotice: "API access tokens are a Power plan feature. Upgrade to create tokens.",
});
