import { Button } from "../../widgets/actions/Button.js";
import { Text } from "../../widgets/data/Text.js";
import { CheckboxField } from "../../widgets/form/CheckboxField.js";
import { Col } from "../../widgets/layout/Col.js";
import { Dialog } from "../../widgets/overlays/Dialog.js";
import { useVoice } from "../../voice/index.js";

/**
 * One ingredient's check row in the walk-through: the
 * host's link identity for the ingredient (the id its
 * instruction references carry), its display name, and
 * whether the current step references it.
 */
export type RecipeIngredientLinkOption = {
  id: string;
  name: string;
  checked: boolean;
};

export type RecipeIngredientLinkingViewProps = {
  /** The current step's position (zero-based) in the
   * instruction list. */
  stepIndex: number;
  /** The total number of instruction steps. */
  stepCount: number;
  /** The current step's text; an empty or blank body
   * renders the voice's no-text wording. */
  stepBody: string;
  /** The ingredients that can be linked, in form order,
   * with the current step's checks applied. */
  ingredients: RecipeIngredientLinkOption[];
  /** Toggle intent: the ingredient's link id. The host
   * folds it into the current step's references — edits
   * land immediately, there is no draft state. */
  onToggleIngredient?: (ingredientId: string) => void;
  /** Bare intent: walk to the previous step. The action
   * disables on the first step. */
  onPreviousStep?: () => void;
  /** Bare intent: walk to the next step. Renders only when
   * provided and the current step is not the last. */
  onNextStep?: () => void;
  /** Bare intent: close the walk-through. Dialog dismissal
   * reports here too — closing is finishing, since edits
   * land as they are made. */
  onDone: () => void;
};

/**
 * RecipeIngredientLinkingView (#1056): the ingredient-
 * linking walk-through dialog — one instruction step at a
 * time, its text, a check row per ingredient, and the
 * previous / next / done navigation — as an internal view
 * RecipeFormPage renders from its `ingredientLinking` data
 * prop. It replaces the walk-through Modal eciperay's
 * RecipeForm renders host-side with Tamagui and text-glyph
 * checkboxes because the form page had no slot for per-step
 * linking (#643 tranche 2c).
 *
 * The host keeps the walk state (which step is current)
 * and the link data; the current step crosses as data —
 * its position, the step total, its body, and the check
 * rows with their states — and every interaction is an
 * intent: a toggle reports the ingredient's link id, the
 * navigation reports bare intents, and done (including
 * dialog dismissal) closes. The heading formats from the
 * voice ("Step {step} of {total}"), the checks render
 * through the DS CheckboxField, and Done carries the
 * primary treatment on the last step, where Next no longer
 * renders — the host modal's own emphasis rule. Presence
 * is the open state, the data-prop pattern.
 */
export function RecipeIngredientLinkingView({
  stepIndex,
  stepCount,
  stepBody,
  ingredients,
  onToggleIngredient,
  onPreviousStep,
  onNextStep,
  onDone,
}: RecipeIngredientLinkingViewProps) {
  const voice = useVoice();
  const copy = voice.recipeIngredientLinkingView;
  const isLastStep = stepIndex >= stepCount - 1;
  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next) {
          onDone();
        }
      }}
      title={copy.heading(stepIndex + 1, stepCount)}
      actions={
        <>
          {onPreviousStep ? (
            <Button variant="secondary" disabled={stepIndex === 0} onPress={onPreviousStep}>
              {copy.previousLabel}
            </Button>
          ) : null}
          {onNextStep && !isLastStep ? (
            <Button variant="primary" onPress={onNextStep}>
              {copy.nextLabel}
            </Button>
          ) : null}
          <Button variant={isLastStep ? "primary" : "secondary"} onPress={onDone}>
            {copy.doneLabel}
          </Button>
        </>
      }
    >
      <Col gap="m">
        <Text variant="hint">{stepBody.trim() ? stepBody : copy.noTextMessage}</Text>
        <Text variant="strong">{copy.prompt}</Text>
        {ingredients.map((ingredient) => (
          <CheckboxField
            key={ingredient.id}
            label={ingredient.name}
            checked={ingredient.checked}
            onCheckedChange={() => {
              onToggleIngredient?.(ingredient.id);
            }}
          />
        ))}
      </Col>
    </Dialog>
  );
}
