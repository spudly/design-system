import { BigFooterShell, type BigFooterData } from "../../widgets/content/BigFooter.js";
import { Alert } from "../../widgets/feedback/Alert.js";
import { Button } from "../../widgets/actions/Button.js";
import { FormScreenLayout } from "../../widgets/layout/FormScreenLayout.js";
import { Text } from "../../widgets/data/Text.js";
import { TextSkeleton } from "../../widgets/feedback/TextSkeleton.js";

/**
 * ImportImagePage (#126, B3c): the import-from-image step —
 * the split view half of Eciperay's `ImportImageView` (the B2
 * audit's page-view disposition). Both buttons are bare
 * intents: the camera/library picker invocation is native
 * business logic and stays app-side (the B3a image-picking
 * decision applied to import — the DS receives no picker
 * library and no picked file). The step's screen keeps the
 * pickers, the import mutation, and navigation.
 *
 * De-styled for #119: the page renders no layout primitives
 * and sets no styling props. The title is Text's `formTitle`
 * variant, and the section rhythm is FormScreenLayout's own.
 *
 * Loading (#996): while the host's import runs, the page shows
 * a one-line text skeleton where the importing status used to
 * render as plain muted text — Stephen's direction was a
 * skeleton or spinner treatment, and the skeleton family is
 * the DS's page-loading pattern (#278); the buttons' disabled
 * state still carries that the import is in flight.
 */

export type ImportImagePageProps = {
  /** The page footer data (#410): one footer object supplied by the host; see BigFooter. */
  footer?: BigFooterData;
  /** Whether an import is in flight; while true, the page shows its loading skeleton and the pick actions are disabled. */
  loading?: boolean;
  /** A host-reported failure message, rendered as the page's error alert; null or absent when there is no error. */
  error?: string | null;
  /** Opens the camera so the user can photograph a recipe to import; when omitted, no camera action renders. */
  onPickCamera?: () => void;
  /** Opens the photo library so the user can pick a recipe image to import; when omitted, no library action renders. */
  onPickLibrary?: () => void;
  /**
   * The duplicate-override intent (#438 Part 3): when the
   * import hit an existing recipe and the host offers the
   * "Import anyway" override, it passes this callback and the
   * button renders inside the page's own stack — the host used
   * to compose that one Button itself under the page (the
   * audit's Button coverage row for the import screen). The
   * duplicate detection and the override import stay host-side.
   */
  onImportAnyway?: () => void;
};

export function ImportImagePage({
  loading = false,
  error,
  onPickCamera,
  onPickLibrary,
  onImportAnyway,
  footer,
}: ImportImagePageProps) {
  return (
    <BigFooterShell footer={footer}>
      <FormScreenLayout>
        <Text variant="formTitle">Import from Image</Text>
        <Button
          variant="primary"
          disabled={loading}
          onPress={() => {
            onPickCamera?.();
          }}
          accessibilityLabel="Take Photo"
        >
          Take Photo
        </Button>
        <Button
          variant="secondary"
          disabled={loading}
          onPress={() => {
            onPickLibrary?.();
          }}
        >
          Choose from Library
        </Button>
        {loading ? <TextSkeleton lines={1} size="sm" /> : null}
        {error ? <Alert severity="error" message={error} /> : null}
        {onImportAnyway ? (
          <Button variant="primary" disabled={loading} onPress={onImportAnyway}>
            Import anyway
          </Button>
        ) : null}
      </FormScreenLayout>
    </BigFooterShell>
  );
}
