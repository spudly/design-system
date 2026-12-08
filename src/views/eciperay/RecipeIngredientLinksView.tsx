import { Button } from "../../widgets/actions/Button.js";
import { ButtonRow } from "../../widgets/actions/ButtonRow.js";
import { Text } from "../../widgets/data/Text.js";
import { Alert } from "../../widgets/feedback/Alert.js";
import { LabeledGroup } from "../../widgets/form/LabeledGroup.js";
import { Col } from "../../widgets/layout/Col.js";
import { useVoice } from "../../voice/index.js";

/**
 * One instruction step's link summary: the host's stable
 * step identity and the names of the ingredients linked to
 * it, in link order. Which ingredients a step references is
 * the host's data; the summary line is the view's.
 */
export type RecipeIngredientLinkStep = {
  key: string;
  linkedIngredientNames: string[];
};

export type RecipeIngredientLinksViewProps = {
  /** Section heading. Defaults to the voice object's
   * recipeIngredientLinksView heading (#539). */
  heading?: string;
  /** The section's intro line. Defaults to the voice
   * object's recipeIngredientLinksView intro (#539). */
  intro?: string;
  /** One summary per instruction step, in step order. */
  steps: RecipeIngredientLinkStep[];
  /** Names of ingredients no step references, in form
   * order; a non-empty list renders the unreferenced
   * warning. The host computes the set (its link data);
   * the view formats the warning. */
  unreferencedIngredientNames?: string[];
  /** A host-reported failure (the AI link suggestion),
   * rendered as an error alert above the actions. */
  error?: string | null;
  /** Whether the walk-through can open: false while there
   * are no named ingredients or no steps to link, which
   * disables the link action. */
  canLink?: boolean;
  /** Bare intent: open the linking walk-through at the
   * first step. Renders the link action only when
   * provided. */
  onLinkIngredients?: () => void;
  /** AI suggestion in flight: the suggest action reads its
   * busy label and disables. */
  isSuggestingLinks?: boolean;
  /** Bare intent: ask the host's AI to suggest links.
   * Renders the suggest action only when provided — the
   * host provides it only for a saved recipe. */
  onSuggestLinks?: () => void;
};

/**
 * RecipeIngredientLinksView (#1056): the recipe form's
 * ingredient-links section — the heading, the intro, one
 * summary line per instruction step, the
 * unreferenced-ingredients warning, and the link / suggest
 * actions — as an internal view RecipeFormPage renders from
 * its `ingredientLinks` data prop. It replaces the section
 * eciperay's RecipeForm renders host-side with Tamagui
 * because the form page had no slot for per-step linking
 * (#643 tranche 2c).
 *
 * The split follows the form's other sections: the host
 * keeps the link data (which ingredients each step
 * references, which are unreferenced, whether linking can
 * open) and the AI suggestion call; the view renders the
 * section itself and formats its lines from the voice —
 * each step's summary from its position and its linked
 * names, the warning from the unreferenced names. Opening
 * the walk-through and suggesting links are bare intents;
 * the walk-through itself is RecipeIngredientLinkingView,
 * rendered from the page's `ingredientLinking` prop.
 */
export function RecipeIngredientLinksView({
  heading: headingProp,
  intro: introProp,
  steps,
  unreferencedIngredientNames = [],
  error,
  canLink = false,
  onLinkIngredients,
  isSuggestingLinks = false,
  onSuggestLinks,
}: RecipeIngredientLinksViewProps) {
  const voice = useVoice();
  const copy = voice.recipeIngredientLinksView;
  const heading = headingProp ?? copy.heading;
  const intro = introProp ?? copy.intro;
  return (
    <LabeledGroup label={heading}>
      <Col gap="s">
        <Text variant="hint">{intro}</Text>
        {steps.map((step, index) => (
          <Text key={step.key} variant="hint">
            {copy.stepSummary(
              index + 1,
              step.linkedIngredientNames.length > 0
                ? step.linkedIngredientNames.join(", ")
                : copy.stepNoneLabel,
            )}
          </Text>
        ))}
        {unreferencedIngredientNames.length > 0 ? (
          <Text variant="error">
            {copy.unreferencedWarning(unreferencedIngredientNames.join(", "))}
          </Text>
        ) : null}
        {error ? <Alert severity="error" message={error} /> : null}
        {onLinkIngredients || onSuggestLinks ? (
          <ButtonRow>
            {onLinkIngredients ? (
              <Button variant="primary" disabled={!canLink} onPress={onLinkIngredients}>
                {copy.linkLabel}
              </Button>
            ) : null}
            {onSuggestLinks ? (
              <Button variant="secondary" disabled={isSuggestingLinks} onPress={onSuggestLinks}>
                {isSuggestingLinks ? copy.suggestingLabel : copy.suggestLabel}
              </Button>
            ) : null}
          </ButtonRow>
        ) : null}
      </Col>
    </LabeledGroup>
  );
}
