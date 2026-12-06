import { useState } from "react";

import { BigFooterShell, type BigFooterData } from "../../widgets/content/BigFooter.js";
import { Alert } from "../../widgets/feedback/Alert.js";
import { Button } from "../../widgets/actions/Button.js";
import { FormScreenLayout } from "../../widgets/layout/FormScreenLayout.js";
import { TextAreaField } from "../../widgets/form/TextAreaField.js";
import { Text } from "../../widgets/data/Text.js";

/**
 * ImportTextPage (#126, B3c): the import-from-text step — the
 * split view half of Eciperay's `ImportTextView` (the B2
 * audit's page-view disposition). The import flow's steps are
 * separate routes; this step's screen keeps the import
 * mutation and navigation, and this view renders the paste
 * form and reports the submit intent.
 *
 * The textarea state is the documented exception to the
 * controlled-form idiom: the B2 audit delegated "props vs.
 * local state" for this view to B3, and it stays local
 * (proposals on #126) — nothing outside the view reads the
 * text before submit, so the host's contract is the same
 * `onSubmit(text)` the app view has today. The text crosses
 * only at submit, trimmed-check included: the button disables
 * on blank text, as in the app view.
 *
 * #956 adds the one seed the share-target flow needs: the host
 * may pass `initialText` (text shared into the app, eciperay
 * #749) and it seeds the local state at mount. The state still
 * stays local and still crosses only at submit, so the
 * exception above is unchanged — the seed is a starting value,
 * not a controlled value: later prop changes do not rewrite
 * text the user is editing.
 *
 * De-styled for #119: the page renders no layout primitives
 * and sets no styling props. The title is Text's `formTitle`
 * variant (the form-flow title treatment), and the section
 * rhythm is FormScreenLayout's own.
 */

export type ImportTextPageProps = {
  /** The page footer data (#410): one footer object supplied by the host; see BigFooter. */
  footer?: BigFooterData;
  /**
   * Optional pre-loaded text (#956): the field starts with this
   * text — e.g. a recipe shared into the app (eciperay #749) —
   * seeded into the local state at mount; the user can edit it
   * before submitting. Omit for the usual empty field.
   */
  initialText?: string;
  /** Whether the text import is in flight; while true, the page renders its loading state. */
  loading?: boolean;
  /** A host-reported failure message, rendered as the page's error alert; null or absent when there is no error. */
  error?: string | null;
  /** Submits the entered recipe text for import, with the field's current text. */
  onSubmit: (text: string) => void;
};

export function ImportTextPage({
  initialText,
  loading = false,
  error,
  onSubmit,
  footer,
}: ImportTextPageProps) {
  const [text, setText] = useState(initialText ?? "");

  return (
    <BigFooterShell footer={footer}>
      <FormScreenLayout>
        <Text variant="formTitle">Import from text</Text>
        <Text variant="hint">Paste a recipe from Word, a web page, or any rich text source.</Text>
        <TextAreaField
          value={text}
          onChangeText={setText}
          placeholder="Paste your recipe here…"
          accessibilityLabel="Recipe text"
        />
        {error ? <Alert severity="error" message={error} /> : null}
        <Button
          variant="primary"
          disabled={!text.trim() || loading}
          onPress={() => {
            onSubmit(text);
          }}
          accessibilityLabel="Import"
        >
          {loading ? "Importing…" : "Import"}
        </Button>
      </FormScreenLayout>
    </BigFooterShell>
  );
}
