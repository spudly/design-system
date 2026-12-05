import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { eciperayFooterFixture } from "../shared/fixtures/eciperayFooterFixture.js";
import { Text } from "../../widgets/data/Text.js";

import { ForgotPasswordPage } from "./ForgotPasswordPage.js";

const meta: Meta<typeof ForgotPasswordPage> = {
  title: "Pages/Eciperay/ForgotPasswordPage",
  component: ForgotPasswordPage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof ForgotPasswordPage>;

/**
 * Interactive wrapper: the field is stateful so the story
 * can be typed in, and submit switches the page to its
 * loading state — so Enter-to-submit (#255) and the
 * held-while-loading guard are observable in Storybook
 * (submit shows "Sending…" and disables the button; the "Submissions: N"
 * readout under the page counts each submit).
 */
function Interactive({
  emailError,
  initialLoading = false,
}: {
  emailError?: string;
  initialLoading?: boolean;
}) {
  const [email, setEmail] = useState("cook@example.com");
  const [loading, setLoading] = useState(initialLoading);
  const [submissions, setSubmissions] = useState(0);
  return (
    <>
      <>
        <ForgotPasswordPage
          footer={eciperayFooterFixture}
          email={email}
          onEmailChange={setEmail}
          loading={loading}
          emailError={emailError ?? null}
          onSubmit={() => {
            setSubmissions((count) => count + 1);
            setLoading(true);
          }}
          signInHref="/signin"
        />
      </>
      <Text>Submissions: {submissions}</Text>
    </>
  );
}

export const Filled: Story = { render: () => <Interactive /> };

export const WithEmailError: Story = { render: () => <Interactive emailError="Enter a valid email address." /> };

export const Loading: Story = { render: () => <Interactive initialLoading /> };
