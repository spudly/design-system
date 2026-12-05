import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { AuthFormStoryStack, useAuthFormDemo } from "./authFormStory.js";
import { ForgotPasswordForm } from "./ForgotPasswordForm.js";

const meta: Meta<typeof ForgotPasswordForm> = {
  title: "Views/Eciperay/ForgotPasswordForm",
  component: ForgotPasswordForm,
};

export default meta;
type Story = StoryObj<typeof ForgotPasswordForm>;

/**
 * Controlled ForgotPasswordForm demo for the stories: holds the field
 * values and loading state internally (seeded from the
 * `loading` prop) and counts submissions in a readout, so a
 * tester can confirm a repeat submit while loading does not
 * submit again.
 */
function Controlled({
  loading: initialLoading = false,
  error,
}: {
  loading?: boolean;
  error?: string | null;
}) {
  const [email, setEmail] = useState("");
  const demo = useAuthFormDemo(initialLoading);
  return (
    <AuthFormStoryStack submissions={demo.submissions}>
      <ForgotPasswordForm
        email={email}
        onEmailChange={setEmail}
        loading={demo.loading}
        error={error}
        onSubmit={demo.onSubmit}
        signInHref="#/sign-in"
      />
    </AuthFormStoryStack>
  );
}

export const Default: Story = { render: () => <Controlled /> };

export const WithError: Story = { render: () => <Controlled error="No account uses that email." /> };

export const Loading: Story = { render: () => <Controlled loading /> };
