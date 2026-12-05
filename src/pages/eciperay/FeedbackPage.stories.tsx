import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { eciperayFooterFixture } from "../shared/fixtures/eciperayFooterFixture.js";

import { FeedbackPage } from "./FeedbackPage.js";

const meta: Meta<typeof FeedbackPage> = {
  title: "Pages/Eciperay/FeedbackPage",
  component: FeedbackPage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof FeedbackPage>;

type FeedbackProps = ComponentProps<typeof FeedbackPage>;

const baseFeedback: FeedbackProps = {
  footer: eciperayFooterFixture,
  message: "The shopping list didn't keep my checks after I closed the app.",
  onMessageChange: () => { /* noop */ },
  replyEmail: "cook@example.com",
  onReplyEmailChange: () => { /* noop */ },
  isBug: true,
  onIsBugChange: () => { /* noop */ },
  onSubmit: () => { /* noop */ },
};

function feedbackStory(extra?: Partial<FeedbackProps>): Story {
  return {
    render: () => (
      <>
        <FeedbackPage {...baseFeedback} {...extra} />
      </>
    ),
  };
}

export const Form: Story = feedbackStory();

export const Submitted: Story = feedbackStory({
  message: "",
  replyEmail: "",
  isBug: false,
  submitted: true,
  onResetPress: () => { /* noop */ },
});

export const FormWithCancel: Story = feedbackStory({
  onCancel: () => { /* noop */ },
});
