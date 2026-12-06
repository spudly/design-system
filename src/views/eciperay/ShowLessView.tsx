import { Alert } from "../../widgets/feedback/Alert.js";
import { Button } from "../../widgets/actions/Button.js";
import { SectionCard } from "../../widgets/content/SectionCard.js";
import { Text } from "../../widgets/data/Text.js";
import { Col } from "../../widgets/layout/Col.js";
import { Row } from "../../widgets/layout/Row.js";
import { useVoice } from "../../voice/index.js";

/**
 * One "show less like this" entry as the host carries it
 * (eciperay's `ShowLessItem`): a source recipe the user asked
 * to see less of.
 */
export type ShowLessEntry = {
  sourceRecipeId: string;
  title: string;
};

export type ShowLessViewProps = {
  /** Section heading. Defaults to the voice object's showLessView title (#539). */
  title?: string;
  /** The section's explanatory line. Defaults to the voice object's showLessView description. */
  description?: string;
  /** Text shown while the entries are loading. Defaults to the voice object's showLessView loading label. */
  loadingLabel?: string;
  /** Message shown when the user has no "show less" entries. Defaults to the voice object's showLessView empty message. */
  emptyMessage?: string;
  /** Text for an entry's Undo action. Defaults to the voice object's showLessView undo label. */
  undoLabel?: string;
  /** Message shown when the initial load failed (`loadFailed`), in place of the list and the empty message. Defaults to the voice object's showLessView load-failed message. */
  loadFailedMessage?: string;
  /** The user's "show less like this" entries to list, each a source recipe with its title and an Undo action. */
  entries: ShowLessEntry[];
  /** The entries are still loading: the section shows `loadingLabel` instead of rows or the empty message. */
  loading?: boolean;
  /** The initial load failed: the list is unknown, not empty. */
  loadFailed?: boolean;
  /** The source recipe id whose undo is in flight, so only that entry shows its pending state; null when nothing is being undone. */
  undoingId?: string | null;
  /** An undo failure message, rendered as an error alert in the section; null/absent shows no alert. */
  error?: string | null;
  /** Called with an entry's source recipe id when its Undo action is pressed; the host removes that "show less" signal. */
  onUndo: (sourceRecipeId: string) => void;
};

/**
 * ShowLessView (#873): the profile "show less like this"
 * section as a view — the review/reset surface for the soft
 * negative signal: each entry is a source recipe the user
 * asked to see less of, and Undo removes the entry and
 * restores the ranking of similar recipes. Entries render as
 * rows with Undo actions on a SectionCard, composed from the
 * shared widgets so hosts no longer build the section
 * themselves. Mirrors FeedbackPreferenceView's structure and
 * the eciperay app host form's contract: the screen keeps the
 * query and the undo mutation, the view renders entries and
 * errors. Entries persist until undone; there is no decay.
 */
export function ShowLessView({
  title: titleProp,
  description: descriptionProp,
  loadingLabel: loadingLabelProp,
  emptyMessage: emptyMessageProp,
  undoLabel: undoLabelProp,
  loadFailedMessage: loadFailedMessageProp,
  entries,
  loading = false,
  loadFailed = false,
  undoingId = null,
  error,
  onUndo,
}: ShowLessViewProps) {
  const voice = useVoice();
  const v = voice.showLessView;
  const title = titleProp ?? v.title;
  const description = descriptionProp ?? v.description;
  const loadingLabel = loadingLabelProp ?? v.loadingLabel;
  const emptyMessage = emptyMessageProp ?? v.emptyMessage;
  const undoLabel = undoLabelProp ?? v.undoLabel;
  const loadFailedMessage = loadFailedMessageProp ?? v.loadFailedMessage;
  return (
    <SectionCard title={title} variant="elevated">
      <Text variant="hint">{description}</Text>
      {loadFailed ? (
        <Alert severity="error" message={loadFailedMessage} />
      ) : loading ? (
        <Text variant="hint">{loadingLabel}</Text>
      ) : entries.length === 0 ? (
        <Text variant="hint">{emptyMessage}</Text>
      ) : (
        <Col>
          {entries.map((entry) => (
            <Row key={entry.sourceRecipeId} between middle gap="m" minHeight={44}>
              <Col grow shrink>
                <Text>{entry.title}</Text>
              </Col>
              <Button
                variant="secondary"
                size="sm"
                disabled={undoingId !== null}
                onPress={() => {
                  onUndo(entry.sourceRecipeId);
                }}
                accessibilityLabel={v.undoLabelFor(entry.title)}
              >
                {undoLabel}
              </Button>
            </Row>
          ))}
        </Col>
      )}
      {error ? <Alert severity="error" message={error} /> : null}
    </SectionCard>
  );
}
