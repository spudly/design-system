import { Col } from "../../widgets/layout/Col.js";
import { PasswordField } from "../../widgets/form/PasswordField.js";
import { useVoice } from "../../voice/index.js";

import { AuthFormSubmit } from "./AuthFormSubmit.js";

/**
 * ResetPasswordForm (#119): the new-password form — the field
 * and its handling as one component, extracted from
 * ResetPasswordPage so the page composes sections while the
 * form owns its layout (the field rhythm and the error line's
 * place above the submit button).
 *
 * The auth cluster's security rule (issue #126) applies in
 * its sharpest form here, as it did in the page: the reset
 * token never crosses the DS boundary at all — it is app-side
 * business logic — and the new password crosses only as a
 * controlled value + change callback, with submission a bare
 * intent.
 *
 * Enter/return in the field submits (#255), mirroring the
 * native-form behavior the retired web view had; while
 * loading the submit button is disabled, so field submission
 * is held the same way.
 */

export type ResetPasswordFormProps = {
  /** Controlled value of the new-password field. */
  password: string;
  /** Called with the new password as the user edits the field. */
  onPasswordChange: (value: string) => void;
  /** A reset request is in flight: the form's fields and submit are held while it runs. */
  loading?: boolean | undefined;
  /** The form-level failure message, rendered as an error alert above the submit button; null/absent shows no alert. */
  error?: string | null | undefined;
  /** Called when the form is submitted; the host sets the new password from the current `password`. */
  onSubmit: () => void;
};

export function ResetPasswordForm({
  password,
  onPasswordChange,
  loading = false,
  error,
  onSubmit,
}: ResetPasswordFormProps) {
  const voice = useVoice();
  const submitLabel = loading
    ? voice.resetPasswordForm.submitPendingLabel
    : voice.resetPasswordForm.submitLabel;
  const submitFromField = () => {
    if (!loading) {
      onSubmit();
    }
  };
  return (
    <Col gap="m">
      <PasswordField
        label={voice.resetPasswordForm.passwordLabel}
        value={password}
        onChangeText={onPasswordChange}
        autoComplete="password-new"
        showPasswordLabel={voice.resetPasswordForm.showPasswordLabel}
        hidePasswordLabel={voice.resetPasswordForm.hidePasswordLabel}
        accessibilityLabel={voice.resetPasswordForm.passwordLabel}
        onSubmitEditing={submitFromField}
        returnKeyType="go"
      />
      <AuthFormSubmit
        error={error}
        loading={loading}
        onSubmit={onSubmit}
        submitLabel={submitLabel}
      />
    </Col>
  );
}
