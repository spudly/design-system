import type { Meta, StoryObj } from "@storybook/react";

import { TextLink } from "../actions/TextLink.js";
import { Col } from "../layout/Col.js";
import { SkeletonOverlayFrame } from "../data/skeletonOverlay.js";

import { LegalSection } from "./LegalSection.js";

const meta: Meta<typeof LegalSection> = {
  title: "Widgets/Content/LegalSection",
  component: LegalSection,
};

export default meta;
type Story = StoryObj<typeof LegalSection>;

export const Default: Story = {
  render: () => (
    <Col maxWidth={430}>
      <LegalSection title="Legal">
        <TextLink href="#/privacy">Privacy Policy</TextLink>
        <TextLink href="#/terms">Terms of Service</TextLink>
      </LegalSection>
    </Col>
  ),
};

export const Loading: Story = {
  render: () => (
    <Col maxWidth={430}>
      <LegalSection title="Legal" loading>
        <TextLink href="#/privacy">Privacy Policy</TextLink>
        <TextLink href="#/terms">Terms of Service</TextLink>
      </LegalSection>
    </Col>
  ),
};

// The overlay verifies the skeleton reproduces the original's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <SkeletonOverlayFrame
      maxWidth={430}
      overlay={
        <LegalSection title="Legal" loading>
                  <TextLink href="#/privacy">Privacy Policy</TextLink>
                  <TextLink href="#/terms">Terms of Service</TextLink>
                </LegalSection>
      }
    >
      <LegalSection title="Legal">
              <TextLink href="#/privacy">Privacy Policy</TextLink>
              <TextLink href="#/terms">Terms of Service</TextLink>
            </LegalSection>
    </SkeletonOverlayFrame>
  ),
};
