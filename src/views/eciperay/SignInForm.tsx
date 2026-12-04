import { Col } from "../../widgets/layout/Col.js";
import { PasswordField } from "../../widgets/form/PasswordField.js";
import { TextField } from "../../widgets/form/TextField.js";
import { TextLink } from "../../widgets/actions/TextLink.js";
import { useVoice } from "../../voice/index.js";

import { AuthFormSubmit, type EmailPasswordFormProps } from "./AuthFormSubmit.js";

/**
 * SignInForm (#119): the sign-in form — the fields and their
 * handling as one component, extracted from SignInPage so the
 * page composes sections while the form owns its layout (the
 * field rhythm, the error line's place above the submit
 * button, and the footer links' tighter stack).
 *
 * The auth cluster's security rule (issue #126) applies as it
 * did in the page: credentials cross as controlled values +
 * change callbacks, submission is a bare intent, and no
 * credentials logic lives here — validation, the auth call,
 * and error mapping are the host's; the host's error crosses
 * back as a string.
 *
 * Enter/return in a field submits (#255), mirroring the
 * native-form behavior the retired web views had; while
 * loading the submit button is disabled, so field submission
 * is held the same way.
 *
 * The email field carries `textContentType="username"` (#988):
 * on sign-in the email IS the credential username, so native
 * password managers pair it with the password field (which
 * defaults to `textContentType="password"` in PasswordField).
 *
 * The footer links are the form's alternate paths: "Create an
 * account" is the primary-weight link, "Forgot password?" the
 * muted one (the app link button's two treatments), stacked
 * tighter than the form's field rhythm, as in the app view.
 */

export type SignInFormProps = EmailPasswordFormProps & {
  /** The create-account destination (#248: navigation crosses as
   * an href, not a press callback); the link renders only when
   * the href is provided. */
  signUpHref?: string | undefined;
  /** The forgot-password destination (#248); the link renders
   * only when the href is provided. */
  forgotPasswordHref?: string | undefined;
};

export function SignInForm({
  email,
  password,
  onEmailChange,
  onPasswordChange,
  loading = false,
  error,
  emailError,
  onSubmit,
  signUpHref,
  forgotPasswordHref,
}: SignInFormProps) {
  const voice = useVoice();
  const submitLabel = loading ? voice.signInForm.submitPendingLabel : voice.signInForm.submitLabel;
  const submitFromField = () => {
    if (!loading) {
      onSubmit();
    }
  };
  return (
    <Col gap="m">
      <TextField
        label={voice.signInForm.emailLabel}
        value={email}
        onChangeText={onEmailChange}
        autoComplete="email"
        textContentType="username"
        autoCapitalize="none"
        keyboardType="email-address"
        accessibilityLabel={voice.signInForm.emailLabel}
        {...(emailError ? { error: emailError } : {})}
        onSubmitEditing={submitFromField}
      />
      <PasswordField
        label={voice.signInForm.passwordLabel}
        value={password}
        onChangeText={onPasswordChange}
        autoComplete="password"
        showPasswordLabel={voice.signInForm.showPasswordLabel}
        hidePasswordLabel={voice.signInForm.hidePasswordLabel}
        accessibilityLabel={voice.signInForm.passwordLabel}
        onSubmitEditing={submitFromField}
        returnKeyType="go"
      />
      <AuthFormSubmit
        error={error}
        loading={loading}
        onSubmit={onSubmit}
        submitLabel={submitLabel}
      />
      {signUpHref || forgotPasswordHref ? (
        <Col gap="s">
          {signUpHref ? (
            <TextLink href={signUpHref}>{voice.signInForm.createAccountLabel}</TextLink>
          ) : null}
          {forgotPasswordHref ? (
            <TextLink tone="muted" href={forgotPasswordHref}>
              {voice.signInForm.forgotPasswordLabel}
            </TextLink>
          ) : null}
        </Col>
      ) : null}
    </Col>
  );
}
