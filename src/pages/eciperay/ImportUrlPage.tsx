import { BigFooterShell, type BigFooterData } from "../../widgets/content/BigFooter.js";
import { Alert } from "../../widgets/feedback/Alert.js";
import { Button } from "../../widgets/actions/Button.js";
import { FormScreenLayout } from "../../widgets/layout/FormScreenLayout.js";
import { Text } from "../../widgets/data/Text.js";
import { TextField } from "../../widgets/form/TextField.js";

/**
 * ImportUrlPage (#126, B3c): the import-from-URL step — the
 * split view half of Eciperay's `ImportUrlView` (the B2
 * audit's page-view disposition). The step's screen keeps the
 * URL state, the import mutation, and navigation; this view
 * renders the form and reports the submit intent.
 *
 * Controlled, the form idiom: the URL crosses as a value +
 * change callback (the screen reads it at submit), validation
 * stays app-side, and the one presentation rule the app view
 * encodes — no import on a blank URL — is mirrored in the
 * submit's disabled state.
 *
 * De-styled for #119: the page renders no layout primitives
 * and sets no styling props. The title is Text's `formTitle`
 * variant (the form-flow title treatment), and the section
 * rhythm is FormScreenLayout's own.
 */

export type ImportUrlPageProps = {
  /** The page footer data (#410): one footer object supplied by the host; see BigFooter. */
  footer?: BigFooterData;
  /** The controlled value of the URL field. */
  url: string;
  /** Reports each edit to the URL field so the host can update `url`. */
  onUrlChange: (value: string) => void;
  /** Whether the URL import is in flight; while true, the page renders its loading state. */
  loading?: boolean;
  /** A host-reported failure message, rendered as the page's error alert; null or absent when there is no error. */
  error?: string | null;
  /** Submits the entered URL for import. */
  onSubmit: () => void;
};

export function ImportUrlPage({
  url,
  onUrlChange,
  loading = false,
  error,
  onSubmit,
  footer,
}: ImportUrlPageProps) {
  // Enter in the URL field submits, as the retired web form did —
  // guarded exactly like the Import button (non-blank URL, not
  // already loading), so the two submit paths can never diverge.
  const submitFromField = () => {
    if (url.trim() && !loading) {
      onSubmit();
    }
  };

  return (
    <BigFooterShell footer={footer}>
      <FormScreenLayout>
        <Text variant="formTitle">Import from URL</Text>
        <TextField
          value={url}
          onChangeText={onUrlChange}
          placeholder="https://example.com/recipe"
          onSubmitEditing={submitFromField}
          returnKeyType="go"
        />
        {error ? <Alert severity="error" message={error} /> : null}
        <Button
          variant="primary"
          disabled={!url.trim() || loading}
          onPress={onSubmit}
          accessibilityLabel="Import"
        >
          {loading ? "Importing…" : "Import"}
        </Button>
      </FormScreenLayout>
    </BigFooterShell>
  );
}
