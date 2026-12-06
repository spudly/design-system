import { useLoadingScope } from "../../contexts/LoadingScope.js";
import { Col } from "../../widgets/layout/Col.js";
import { Button } from "../../widgets/actions/Button.js";
import { SectionCard } from "../../widgets/content/SectionCard.js";
import { Text } from "../../widgets/data/Text.js";
import { useVoice } from "../../voice/index.js";

import { SectionMutedText } from "./SectionMutedText.js";
import {
  RecipeExportPickerView,
  type RecipeExportPickerViewProps,
} from "./RecipeExportPickerView.js";

export type TransferRecipesViewProps = {
  /** Section heading. Defaults to the voice object's transferRecipesView title (#539). */
  title?: string;
  /** The section's explanatory line. */
  hint?: string;
  /** The export picker's props, composed by the host. */
  exportPicker: RecipeExportPickerViewProps;
  /**
   * The import intent: the host owns the file picking itself
   * (a hidden file input on web, the platform picker on
   * native) and runs the import; the button reports the press.
   */
  onImportPress: () => void;
  /** Text for the Import button. Defaults to the voice object's transferRecipesView import label. */
  importLabel?: string;
  /** Text for the Import button while an import is running. Defaults to the voice object's transferRecipesView import-pending label. */
  importPendingLabel?: string;
  /** An import is running: the Import button disables and shows `importPendingLabel`. */
  importPending?: boolean;
  /** The last import's outcome line. */
  importSummary?: string | null;
  /** An import/export failure message, rendered as an error line in the section; null/absent shows no error. */
  error?: string | null;
  /** Loading state (#278): the section title skeletonizes
   * through the SectionCard, the hint renders as a text
   * skeleton at its own (md) size, the nested export picker
   * receives the loading state (its own `loading` prop still
   * applies on its own), the Import action stays rendered
   * inside the card's loading scope so the Button renders as
   * a rectangle skeleton at its normal geometry, and the
   * import summary and error lines are hidden. An enclosing
   * composite's LoadingScope can also put the view into this
   * state without prop-drilling. */
  loading?: boolean;
};

/**
 * TransferRecipesView (#438 Part 3): the profile "Transfer
 * recipes" section as a view — the export picker over the
 * import action on a SectionCard, composed from the shared
 * widgets and the RecipeExportPickerView so hosts no longer
 * import SectionCard / Text / Button to build the section
 * themselves (the eciperay audit's coverage disposition for
 * those specifiers).
 *
 * The import's file mechanics stay with the host: the view's
 * button reports the press and the host opens its picker and
 * runs the import, reporting the outcome back as the summary
 * and error lines.
 */
export function TransferRecipesView({
  title: titleProp,
  hint: hintProp,
  exportPicker,
  onImportPress,
  importLabel: importLabelProp,
  importPendingLabel: importPendingLabelProp,
  importPending = false,
  importSummary,
  error,
  loading = false,
}: TransferRecipesViewProps) {
  const voice = useVoice();
  const title = titleProp ?? voice.transferRecipesView.title;
  const hint = hintProp ?? voice.transferRecipesView.hint;
  const importLabel = importLabelProp ?? voice.transferRecipesView.importLabel;
  const importPendingLabel = importPendingLabelProp ?? voice.transferRecipesView.importPendingLabel;
  const showSkeleton = useLoadingScope(loading);
  return (
    <SectionCard title={title} variant="elevated" loading={showSkeleton}>
      <Col gap="m">
        <SectionMutedText loading={showSkeleton} text={hint} />
        <RecipeExportPickerView
          {...exportPicker}
          loading={showSkeleton || exportPicker.loading === true}
        />
        <Button variant="secondary" disabled={importPending} onPress={onImportPress}>
          {importPending ? importPendingLabel : importLabel}
        </Button>
        {importSummary && !showSkeleton ? <Text variant="success">{importSummary}</Text> : null}
        {error && !showSkeleton ? <Text variant="error">{error}</Text> : null}
      </Col>
    </SectionCard>
  );
}
