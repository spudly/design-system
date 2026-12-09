import { Alert } from "../../widgets/feedback/Alert.js";
import { Button } from "../../widgets/actions/Button.js";
import { SectionCard } from "../../widgets/content/SectionCard.js";
import { Text } from "../../widgets/data/Text.js";
import { Col } from "../../widgets/layout/Col.js";
import { Row } from "../../widgets/layout/Row.js";
import { useVoice } from "../../voice/index.js";

/**
 * One hidden-recipe entry as the host carries it
 * (eciperay's hidden list): a recipe the user hard-hid
 * with "Not interested".
 */
export type HiddenRecipeEntry = {
  recipeId: string;
  title: string;
};

export type HiddenRecipesViewProps = {
  /** Section heading. Defaults to the voice object's hiddenRecipesView title (#1108). */
  title?: string;
  /** The section's explanatory line. Defaults to the voice object's hiddenRecipesView description. */
  description?: string;
  /** Text shown while the entries are loading. Defaults to the voice object's hiddenRecipesView loading label. */
  loadingLabel?: string;
  /** Message shown when the user has no hidden recipes. Defaults to the voice object's hiddenRecipesView empty message. */
  emptyMessage?: string;
  /** Text for an entry's Unhide action. Defaults to the voice object's hiddenRecipesView unhide label. */
  unhideLabel?: string;
  /** Message shown when the initial load failed (`loadFailed`), in place of the list and the empty message. Defaults to the voice object's hiddenRecipesView load-failed message. */
  loadFailedMessage?: string;
  /** The user's hidden recipes to list, each a recipe with its title and an Unhide action. */
  entries: HiddenRecipeEntry[];
  /** The entries are still loading: the section shows `loadingLabel` instead of rows or the empty message. */
  loading?: boolean;
  /** The initial load failed: the list is unknown, not empty. */
  loadFailed?: boolean;
  /** The recipe id whose unhide is in flight, so only that entry shows its pending state; null when nothing is being unhidden. */
  unhidingId?: string | null;
  /** An unhide failure message, rendered as an error alert in the section; null/absent shows no alert. */
  error?: string | null;
  /** Called with an entry's recipe id when its Unhide action is pressed; the host removes that hard hide. */
  onUnhide: (recipeId: string) => void;
};

/**
 * HiddenRecipesView (#1108): the profile "Hidden recipes"
 * section as a view — the sole reversal surface for a hard
 * hide ("Not interested"): each entry is a recipe the user
 * hid, and Unhide removes the entry and restores the recipe
 * to their recommendations. Entries render as rows with
 * Unhide actions on a SectionCard, composed from the shared
 * widgets so hosts no longer build the section themselves.
 * Mirrors ShowLessView's structure exactly (#873) and the
 * eciperay app host form's contract: the screen keeps the
 * query and the unhide mutation, the view renders entries
 * and errors.
 */
export function HiddenRecipesView({
  title: titleProp,
  description: descriptionProp,
  loadingLabel: loadingLabelProp,
  emptyMessage: emptyMessageProp,
  unhideLabel: unhideLabelProp,
  loadFailedMessage: loadFailedMessageProp,
  entries,
  loading = false,
  loadFailed = false,
  unhidingId = null,
  error,
  onUnhide,
}: HiddenRecipesViewProps) {
  const voice = useVoice();
  const v = voice.hiddenRecipesView;
  const title = titleProp ?? v.title;
  const description = descriptionProp ?? v.description;
  const loadingLabel = loadingLabelProp ?? v.loadingLabel;
  const emptyMessage = emptyMessageProp ?? v.emptyMessage;
  const unhideLabel = unhideLabelProp ?? v.unhideLabel;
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
            <Row key={entry.recipeId} between middle gap="m" minHeight={44}>
              <Col grow shrink>
                <Text>{entry.title}</Text>
              </Col>
              <Button
                variant="secondary"
                size="sm"
                disabled={unhidingId !== null}
                onPress={() => {
                  onUnhide(entry.recipeId);
                }}
                accessibilityLabel={v.unhideLabelFor(entry.title)}
              >
                {unhideLabel}
              </Button>
            </Row>
          ))}
        </Col>
      )}
      {error ? <Alert severity="error" message={error} /> : null}
    </SectionCard>
  );
}
