import { Col } from "../../widgets/layout/Col.js";
import { TextField } from "../../widgets/form/TextField.js";
import { TextLink } from "../../widgets/actions/TextLink.js";
import { useVoice } from "../../voice/index.js";

import { AuthFormSubmit } from "./AuthFormSubmit.js";

/**
 * ForgotPasswordForm (#119): the reset-request form — the
 * field and its handling as one component, extracted from
 * ForgotPasswordPage so the page composes sections while the
 * form owns its layout (the field rhythm, the error line's
 * place above the submit button, and the back link below it).
 *
 * The auth cluster's security rule (issue #126) applies as it
 * did in the page: the email crosses as a controlled value +
 * change callback, submission is a bare intent, and no
 * credentials logic lives here. The back link renders only
 * when the host wires it, as in the app view, in the muted
 * link treatment (the app link button's muted variant).
 *
 * Enter/return in the field submits (#255), mirroring the
 * native-form behavior the retired web view had; while
 * loading the submit button is disabled, so field submission
 * is held the same way.
 */

export type ForgotPasswordFormProps = {
  /** Controlled value of the email field. */
  email: string;
  /** Called with the email as the user edits the field. */
  onEmailChange: (value: string) => void;
  /** A reset request is in flight: the form's fields and submit are held while it runs. */
  loading?: boolean | undefined;
  /** The form-level failure message, rendered as an error alert above the submit button; null/absent shows no alert. */
  error?: string | null | undefined;
  /** The host's field-level email validation error (#535):
   * renders under the email field with the field's error
   * styling, distinct from the form-level `error` alert. */
  emailError?: string | null | undefined;
  /** Called when the form is submitted; the host requests a password reset for the current `email`. */
  onSubmit: () => void;
  /** The sign-in destination (#248: navigation crosses as an
   * href, not a press callback); the "Back to sign in" link
   * renders only when the href is provided. */
  signInHref?: string | undefined;
};

export function ForgotPasswordForm({
  email,
  onEmailChange,
  loading = false,
  error,
  emailError,
  onSubmit,
  signInHref,
}: ForgotPasswordFormProps) {
  const voice = useVoice();
  const submitLabel = loading
    ? voice.forgotPasswordForm.submitPendingLabel
    : voice.forgotPasswordForm.submitLabel;
  const submitFromField = () => {
    if (!loading) {
      onSubmit();
    }
  };
  return (
    <Col gap="m">
      <TextField
        label={voice.forgotPasswordForm.emailLabel}
        value={email}
        onChangeText={onEmailChange}
        autoComplete="email"
        autoCapitalize="none"
        keyboardType="email-address"
        accessibilityLabel={voice.forgotPasswordForm.emailLabel}
        {...(emailError ? { error: emailError } : {})}
        onSubmitEditing={submitFromField}
        returnKeyType="go"
      />
      <AuthFormSubmit
        error={error}
        loading={loading}
        onSubmit={onSubmit}
        submitLabel={submitLabel}
      />
      {signInHref ? (
        <TextLink tone="muted" href={signInHref}>
          {voice.forgotPasswordForm.backToSignInLabel}
        </TextLink>
      ) : null}
    </Col>
  );
}
