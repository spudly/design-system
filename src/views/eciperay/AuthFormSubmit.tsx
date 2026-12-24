import { Alert } from "../../widgets/feedback/Alert.js";
import { Button } from "../../widgets/actions/Button.js";

/**
 * The credential-field props shared by SignInForm and SignUpForm
 * (#587 phase 3): the controlled email/password values and their
 * change callbacks, the loading/error state, the host's
 * field-level email validation error, and the bare submit
 * intent. Each form's own props extend this with its extra
 * fields and destinations.
 */
export type EmailPasswordFormProps = {
  /** The controlled value shown in the email field; the host
   * owns it and updates it from `onEmailChange` as the user edits. */
  email: string;
  /** The controlled value shown in the password field; the host
   * owns it and updates it from `onPasswordChange` as the user edits. */
  password: string;
  /** Called with the new text each time the user edits the email
   * field; the host stores it and passes it back as `email`. */
  onEmailChange: (value: string) => void;
  /** Called with the new text each time the user edits the password
   * field; the host stores it and passes it back as `password`. */
  onPasswordChange: (value: string) => void;
  /** Whether a submission is in flight: while true, the submit
   * button is disabled and submission from a field is held, so
   * the form cannot be submitted twice. */
  loading?: boolean | undefined;
  /** The host's form-level error (e.g. a failed auth attempt
   * mapped to a message): renders as an error alert above the
   * submit button when set; null or undefined shows no alert. */
  error?: string | null | undefined;
  /** The host's field-level email validation error (#535):
   * renders under the email field with the field's error
   * styling, distinct from the form-level `error` alert. */
  emailError?: string | null | undefined;
  /** Called as a bare submit intent when the user presses the
   * submit button or submits from a field (Enter/return); the
   * host validates the current controlled values and performs
   * the auth call — no values cross with the call itself. */
  onSubmit: () => void;
};

export type AuthFormSubmitProps = {
  /** The form-level error: renders as an error alert above
   * the submit button when set. */
  error?: string | null | undefined;
  /** While loading, the submit button is disabled (the forms'
   * field submission is held the same way). */
  loading?: boolean | undefined;
  /** Called when the submit button is pressed; the host submits the form's current values. */
  onSubmit: () => void;
  /** The submit button's label — also its accessible name;
   * the caller resolves the pending variant while loading. */
  submitLabel: string;
};

/**
 * The form-level error alert + primary submit button shared
 * by the auth forms (ForgotPasswordForm, ResetPasswordForm,
 * SignInForm, SignUpForm): each form carried an identical copy
 * of this tail — the error line's place above the submit
 * button is part of the forms' shared rhythm. Extracted for
 * #587 phase 2. Internal helper, not a view component of its
 * own: NOT exported as a per-component view subpath, exercised through
 * the four forms' stories.
 */
export function AuthFormSubmit({
  error,
  loading = false,
  onSubmit,
  submitLabel,
}: AuthFormSubmitProps) {
  return (
    <>
      {error ? <Alert severity="error" message={error} /> : null}
      <Button
        variant="primary"
        disabled={loading}
        onPress={onSubmit}
        accessibilityLabel={submitLabel}
      >
        {submitLabel}
      </Button>
    </>
  );
}
