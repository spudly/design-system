import { useLoadingScope } from "../../contexts/LoadingScope.js";
import { Button } from "../../widgets/actions/Button.js";
import { Row } from "../../widgets/layout/Row.js";
import { Col } from "../../widgets/layout/Col.js";
import { SectionCard } from "../../widgets/content/SectionCard.js";
import { Text } from "../../widgets/data/Text.js";
import { useVoice } from "../../voice/index.js";

import { SectionMutedText } from "./SectionMutedText.js";

export type AccountDataViewProps = {
  /** Section heading. Defaults to the voice object's accountDataView title (#539). */
  title?: string;
  /** The section's explanatory line. */
  description?: string;
  /** Called when the Export action is pressed; the host runs the data export. Omit it to hide the export action. */
  onExportData?: () => void;
  /** Text for the export button. Defaults to the voice object's accountDataView export label. */
  exportLabel?: string;
  /** Text for the export button while an export is in flight. Defaults to the voice object's accountDataView export-pending label. */
  exportPendingLabel?: string;
  /** An export is in flight: the export button disables and shows `exportPendingLabel`. */
  exportPending?: boolean;
  /** Called when the Delete action is pressed; the host presents its deletion confirmation flow. Omit it to hide the delete action. */
  onDeleteAccount?: () => void;
  /** Text for the delete-account button. Defaults to the voice object's accountDataView delete label. */
  deleteLabel?: string;
  /** Text for the delete button while deletion is in flight. Defaults to the voice object's accountDataView delete-pending label. */
  deletePendingLabel?: string;
  /** A deletion is in flight: the delete button disables and shows `deletePendingLabel`. */
  deletePending?: boolean;
  /** An export/deletion failure message, rendered as an error line under the actions; null/absent shows no error. */
  error?: string | null;
  /** Loading state (#278): the section title skeletonizes
   * through the SectionCard, the description renders as a text
   * skeleton at its own (md) size, and the export/delete
   * actions stay rendered inside the card's loading scope so
   * each Button renders as a rectangle skeleton at its normal
   * geometry; the error line is hidden. An enclosing
   * composite's LoadingScope can also put the view into this
   * state without prop-drilling. */
  loading?: boolean;
};

/**
 * AccountDataView (#438 Part 3): the profile "Your data"
 * section as a view — the data-export and account-deletion
 * actions on a SectionCard, composed from the shared widgets
 * so hosts no longer import SectionCard / Text / Button to
 * build the section themselves (the eciperay audit's coverage
 * disposition for those specifiers).
 *
 * Both actions are bare intents: the export download, the
 * deletion confirmation flow, and the API calls stay with the
 * host (the deletion confirmation composes ConfirmActionView
 * where the host presents it). Pending flags cross as props
 * and switch the labels, as the host section's busy states do.
 */
export function AccountDataView({
  title: titleProp,
  description: descriptionProp,
  onExportData,
  exportLabel: exportLabelProp,
  exportPendingLabel: exportPendingLabelProp,
  exportPending = false,
  onDeleteAccount,
  deleteLabel: deleteLabelProp,
  deletePendingLabel: deletePendingLabelProp,
  deletePending = false,
  error,
  loading = false,
}: AccountDataViewProps) {
  const voice = useVoice();
  const title = titleProp ?? voice.accountDataView.title;
  const description = descriptionProp ?? voice.accountDataView.description;
  const exportLabel = exportLabelProp ?? voice.accountDataView.exportLabel;
  const exportPendingLabel = exportPendingLabelProp ?? voice.accountDataView.exportPendingLabel;
  const deleteLabel = deleteLabelProp ?? voice.accountDataView.deleteLabel;
  const deletePendingLabel = deletePendingLabelProp ?? voice.accountDataView.deletePendingLabel;
  const showSkeleton = useLoadingScope(loading);
  return (
    <SectionCard title={title} variant="elevated" loading={showSkeleton}>
      <Col gap="m">
        <SectionMutedText loading={showSkeleton} text={description} />
        <Row middle wrap gap="s">
          {onExportData ? (
            <Button variant="secondary" disabled={exportPending} onPress={onExportData}>
              {exportPending ? exportPendingLabel : exportLabel}
            </Button>
          ) : null}
          {onDeleteAccount ? (
            <Button variant="danger" disabled={deletePending} onPress={onDeleteAccount}>
              {deletePending ? deletePendingLabel : deleteLabel}
            </Button>
          ) : null}
        </Row>
        {error && !showSkeleton ? <Text variant="error">{error}</Text> : null}
      </Col>
    </SectionCard>
  );
}
