import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { AuthFormStoryStack, useAuthFormDemo } from "./authFormStory.js";
import { SignUpForm } from "./SignUpForm.js";


const meta: Meta<typeof SignUpForm> = {
  title: "Views/Eciperay/SignUpForm",
  component: SignUpForm,
};

export default meta;
type Story = StoryObj<typeof SignUpForm>;

/**
 * Controlled SignUpForm demo for the stories: holds the field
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
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const demo = useAuthFormDemo(initialLoading);
  return (
    <AuthFormStoryStack submissions={demo.submissions}>
      <SignUpForm
        displayName={displayName}
        email={email}
        password={password}
        onDisplayNameChange={setDisplayName}
        onEmailChange={setEmail}
        onPasswordChange={setPassword}
        loading={demo.loading}
        error={error}
        onSubmit={demo.onSubmit}
        signInHref="#/sign-in"
        legalNotice={[
          { type: "text", text: "By continuing you accept the " },
          { type: "link", label: "Terms", href: "#/terms" },
          { type: "text", text: " and " },
          { type: "link", label: "Privacy Policy", href: "#/privacy" },
          { type: "text", text: "." },
        ]}
      />
    </AuthFormStoryStack>
  );
}

export const Default: Story = { render: () => <Controlled /> };

export const WithError: Story = { render: () => <Controlled error="That email is already registered." /> };

export const Loading: Story = { render: () => <Controlled loading /> };
