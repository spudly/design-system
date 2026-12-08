/* eslint-disable max-lines -- single component's story catalog is one cohesive demo unit; splitting it across files would scatter the stories Chromatic and reviewers browse together (#902 T4) */
import { useRef, useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { Col } from "../../widgets/layout/Col.js";
import type { RecipeIngredientRow } from "../../views/eciperay/RecipeIngredientListView.js";
import type { RecipeInstructionRow } from "../../views/eciperay/RecipeInstructionListView.js";
import { recipeTipStoryRows } from "../../views/eciperay/recipeListStory.js";
import type { RecipeTipRow } from "../../views/eciperay/RecipeTipsEditorView.js";
import { Button } from "../../widgets/actions/Button.js";
import { storyImageWide } from "../../storyFixtures.js";
import { recipeFormFixture } from "../shared/fixtures/recipeFormFixture.js";
import { eciperayFooterFixture } from "../shared/fixtures/eciperayFooterFixture.js";
import { SkeletonOverlayFrame } from "../../widgets/data/skeletonOverlay.js";

import { RecipeFormPage, type RecipeFormPageProps } from "./RecipeFormPage.js";

const noop = () => {
  /* noop */
};

/**
 * Stories for the real RecipeFormPage component (#124) — the
 * recipe form's view layer, driven by fixture props in a stateful
 * harness (the page is controlled; the harness plays the app
 * host's part). The image section renders the real
 * RecipeImageView through the page's `image` data prop (the
 * #124 view-half contract, landed in #130), and the two list
 * sections render the real RecipeIngredientListView /
 * RecipeInstructionListView through the `ingredients` /
 * `instructions` data props (#130, tranche T4), with plain
 * Drag stand-ins bound as the drag handles — in the apps the
 * handles are the hosts' drag-container activators, per
 * Stephen's 2026-11-09 boundary on #130.
 *
 * The frame matches the other page stories: a phone viewport
 * (430×844) by default, so screenshots are deterministic. Theme pinned
 * to Warm Harvest, Eciperay's brand.
 */
const meta: Meta<typeof RecipeFormPage> = {
  title: "Pages/Eciperay/RecipeFormPage",
  component: RecipeFormPage,
  globals: { theme: "light_warmHarvest" },
};

export default meta;
type Story = StoryObj<typeof RecipeFormPage>;

const ingredientRows: RecipeIngredientRow[] = [
  { key: "chicken", quantity: "1 1/2", unit: "lb", name: "Chicken breasts" },
  { key: "garlic", quantity: "4", unit: "", name: "Garlic cloves" },
  { key: "cream", quantity: "1", unit: "cup", name: "Heavy cream" },
];

const instructionRows: RecipeInstructionRow[] = [
  { key: "sear", body: "Season the chicken and sear in a large skillet until golden." },
  { key: "simmer", body: "Pour in the cream and simmer gently until the sauce thickens." },
];

const sectionedIngredientRows: RecipeIngredientRow[] = [
  { key: "chicken", quantity: "1 1/2", unit: "lb", name: "Chicken breasts" },
  { key: "sauce-h", kind: "heading", quantity: "", unit: "", name: "For the sauce" },
  { key: "cream", quantity: "1", unit: "cup", name: "Heavy cream" },
  { key: "garlic", quantity: "4", unit: "", name: "Garlic cloves" },
];

const sectionedInstructionRows: RecipeInstructionRow[] = [
  { key: "prep-h", kind: "heading", body: "Prep" },
  {
    key: "sear",
    title: "Sear the chicken",
    body: "Season the chicken and sear in a large skillet until golden.",
  },
  { key: "sauce-h", kind: "heading", body: "For the sauce" },
  { key: "simmer", body: "Pour in the cream and simmer gently until the sauce thickens." },
];

/** The drag-handle stand-in the harness binds into each row:
 * in the apps this node is the drag container's activator. */
function dragHandle(label: string, grip: ReactNode) {
  return (
    <Button
      variant="secondary"
      size="sm"
      accessibilityLabel={label}
      onPress={() => {
        /* noop */
      }}
    >
      {grip}
    </Button>
  );
}

type FormOverrides = Partial<
  Pick<
    RecipeFormPageProps,
    | "contentLocked"
    | "changedFields"
    | "revertLabels"
    | "tagsRevertLabel"
    | "ingredientsChangedLabel"
    | "instructionsChangedLabel"
    | "isSubmitting"
    | "submitError"
    | "loadingTags"
  >
>;

function FormHarness({
  submitLabel,
  empty = false,
  sectioned = false,
  ...overrides
}: { submitLabel: string; empty?: boolean; sectioned?: boolean } & FormOverrides) {
  const fixture = recipeFormFixture;
  const [title, setTitle] = useState(empty ? "" : fixture.title);
  const [description, setDescription] = useState(empty ? "" : fixture.description);
  const [servings, setServings] = useState(empty ? "4" : fixture.servings);
  const [prepTimeMin, setPrepTimeMin] = useState(empty ? "" : fixture.prepTimeMin);
  const [cookTimeMin, setCookTimeMin] = useState(empty ? "" : fixture.cookTimeMin);
  const [sourceUrl, setSourceUrl] = useState(empty ? "" : fixture.sourceUrl);
  const [tagIds, setTagIds] = useState<string[]>(empty ? [] : fixture.tagIds);
  const [imageUri, setImageUri] = useState<string | null>(empty ? null : storyImageWide);
  const [ingredients, setIngredients] = useState<RecipeIngredientRow[]>(
    empty ? [] : sectioned ? sectionedIngredientRows : ingredientRows,
  );
  // Monotonic key counters for added rows: deriving a key from the
  // current row count would reuse a removed row's key on a later add.
  const addedIngredientCount = useRef(0);
  const addedInstructionCount = useRef(0);
  const addedTipCount = useRef(0);
  const [tips, setTips] = useState<RecipeTipRow[]>(empty ? [] : recipeTipStoryRows);
  const [instructions, setInstructions] = useState<RecipeInstructionRow[]>(
    empty ? [] : sectioned ? sectionedInstructionRows : instructionRows,
  );
  return (
    <RecipeFormPage
      footer={eciperayFooterFixture}
      title={title}
      onTitleChange={setTitle}
      description={description}
      onDescriptionChange={setDescription}
      servings={servings}
      onServingsChange={setServings}
      prepTimeMin={prepTimeMin}
      onPrepTimeMinChange={setPrepTimeMin}
      cookTimeMin={cookTimeMin}
      onCookTimeMinChange={setCookTimeMin}
      sourceUrl={sourceUrl}
      onSourceUrlChange={setSourceUrl}
      tagOptions={fixture.tagOptions}
      tagIds={tagIds}
      onTagIdsChange={setTagIds}
      onGenerateDescription={noop}
      onRevertField={noop}
      onRevertTags={noop}
      onRevertIngredients={noop}
      onRevertInstructions={noop}
      image={{
        imagePreviewUri: imageUri,
        onPickImageRequest: noop,
        onTakePhotoRequest: noop,
        onGenerateImageRequest: noop,
        onRemoveImage: () => {
          setImageUri(null);
        },
      }}
      ingredients={{
        rows: ingredients,
        onFieldChange: (key, field, value) => {
          setIngredients((prev) => prev.map((r) => (r.key === key ? { ...r, [field]: value } : r)));
        },
        onRemove: (key) => {
          setIngredients((prev) => prev.filter((r) => r.key !== key));
        },
        onAdd: () => {
          setIngredients((prev) => [
            ...prev,
            {
              key: `added-${(addedIngredientCount.current += 1)}`,
              quantity: "",
              unit: "",
              name: "",
            },
          ]);
        },
        onAddHeading: () => {
          setIngredients((prev) => [
            ...prev,
            {
              key: `added-heading-${(addedIngredientCount.current += 1)}`,
              kind: "heading" as const,
              quantity: "",
              unit: "",
              name: "",
            },
          ]);
        },
        renderDragHandle: (_row, index, grip) =>
          dragHandle(`Reorder ingredient ${index + 1}`, grip),
      }}
      instructions={{
        rows: instructions,
        onBodyChange: (key, value) => {
          setInstructions((prev) => prev.map((r) => (r.key === key ? { ...r, body: value } : r)));
        },
        onTitleChange: (key, value) => {
          setInstructions((prev) => prev.map((r) => (r.key === key ? { ...r, title: value } : r)));
        },
        onRemove: (key) => {
          setInstructions((prev) => prev.filter((r) => r.key !== key));
        },
        onAdd: () => {
          setInstructions((prev) => [
            ...prev,
            { key: `added-${(addedInstructionCount.current += 1)}`, body: "" },
          ]);
        },
        onAddHeading: () => {
          setInstructions((prev) => [
            ...prev,
            {
              key: `added-heading-${(addedInstructionCount.current += 1)}`,
              kind: "heading" as const,
              body: "",
            },
          ]);
        },
        renderDragHandle: (_row, index, grip) => dragHandle(`Reorder step ${index + 1}`, grip),
      }}
      tips={{
        rows: tips,
        renderDragHandle: (_row, index, grip) => dragHandle(`Reorder tip ${index + 1}`, grip),
        onTextChange: (key, value) => {
          setTips((prev) => prev.map((r) => (r.key === key ? { ...r, text: value } : r)));
        },
        onRemove: (key) => {
          setTips((prev) => prev.filter((r) => r.key !== key));
        },
        onAdd: () => {
          setTips((prev) => [
            ...prev,
            { key: `added-tip-${(addedTipCount.current += 1)}`, text: "" },
          ]);
        },
      }}
      submitLabel={submitLabel}
      onSubmit={noop}
      {...overrides}
    />
  );
}

export const Default: Story = {
  render: () => (
    <>
      <FormHarness submitLabel="Create Recipe" />
    </>
  ),
};

export const Empty: Story = {
  render: () => (
    <>
      <FormHarness submitLabel="Create Recipe" empty />
    </>
  ),
};

/** The active version's lock: list slots are replaced by the lock
 * notice; scalars and tags stay editable. */
export const ContentLocked: Story = {
  render: () => (
    <>
      <FormHarness submitLabel="Save Changes" contentLocked />
    </>
  ),
};

/** The version-diff presentation: changed scalars get the warning
 * wash and a revert affordance; changed lists get their banners. */
export const VersionDiff: Story = {
  render: () => (
    <>
      <FormHarness
        submitLabel="Save Draft"
        changedFields={["title", "servings", "image"]}
        revertLabels={{
          title: "Creamy Tuscan Garlic Chicken (original)",
          servings: "6",
          image: "the parent version's image",
        }}
        tagsRevertLabel="Dinner, Chicken"
        ingredientsChangedLabel="Ingredients changed from parent version (6 ingredients)"
        instructionsChangedLabel="Instructions changed from parent version (4 steps)"
      />
    </>
  ),
};

export const LoadingTags: Story = {
  render: () => (
    <>
      <FormHarness submitLabel="Create Recipe" loadingTags />
    </>
  ),
};

// The overlay verifies the tag-pill skeletons reproduce the loaded tag row's shape/size (#278).
export const LoadingOverlay: Story = {
  render: () => (
    <SkeletonOverlayFrame
      height="100%"
      overlay={
        <FormHarness submitLabel="Create Recipe" loadingTags />
      }
    >
      <FormHarness submitLabel="Create Recipe" />
    </SkeletonOverlayFrame>
  ),
};

/** Sectioned form (#1081): heading rows in both lists, a step
 * title field, and the add-heading actions beside add. */
export const Sectioned: Story = {
  render: () => (
    <Col width={430} height={844}>
      <FormHarness submitLabel="Create Recipe" sectioned />
    </Col>
  ),
};

/** A picked image waiting for its decision (#1056): the page
 * renders the pending-image dialog — preview, Use image,
 * Crop image, Discard — over the form. */
export const PendingImage: Story = {
  render: () => (
    <FormHarness
      submitLabel="Create Recipe"
      pendingImage={{
        imageUri: storyImageWide,
        onUse: noop,
        onCrop: noop,
        onDiscard: noop,
      }}
    />
  ),
};

/** The crop flow open on the pending image (#1056): the page
 * renders the crop dialog — the frame at the image's aspect
 * ratio, the crop box in frame percentages, and the move /
 * resize buttons. The wrapper plays the host's part: its
 * crop state and its nudge math (a 5% step, clamped). */
function ImageCropStory() {
  const [cropRect, setCropRect] = useState({ x: 240, y: 160, width: 720, height: 480 });
  const clamp = (rect: { x: number; y: number; width: number; height: number }) => {
    const width = Math.min(Math.max(rect.width, 40), 1200);
    const height = Math.min(Math.max(rect.height, 40), 800);
    return {
      width,
      height,
      x: Math.min(Math.max(rect.x, 0), 1200 - width),
      y: Math.min(Math.max(rect.y, 0), 800 - height),
    };
  };
  return (
    <FormHarness
      submitLabel="Create Recipe"
      imageCrop={{
        imageUri: storyImageWide,
        imageWidth: 1200,
        imageHeight: 800,
        cropRect,
        onNudge: (direction) => {
          setCropRect((rect) =>
            clamp({
              ...rect,
              x: rect.x + (direction === "left" ? -60 : direction === "right" ? 60 : 0),
              y: rect.y + (direction === "up" ? -40 : direction === "down" ? 40 : 0),
            }),
          );
        },
        onGrow: () => {
          setCropRect((rect) => clamp({ ...rect, width: rect.width + 60, height: rect.height + 40 }));
        },
        onShrink: () => {
          setCropRect((rect) =>
            clamp({ ...rect, width: rect.width - 60, height: rect.height - 40 }),
          );
        },
        onApply: noop,
        onCancel: noop,
      }}
    />
  );
}

export const ImageCrop: Story = {
  render: () => <ImageCropStory />,
};

/** The ingredient-links section in the form (#1056): per-step
 * summaries, an unreferenced ingredient warning, and the
 * link / suggest actions after the tips section. */
export const IngredientLinks: Story = {
  render: () => (
    <FormHarness
      submitLabel="Create Recipe"
      ingredientLinks={{
        steps: [
          { key: "step-1", linkedIngredientNames: ["Chicken thighs", "Olive oil"] },
          { key: "step-2", linkedIngredientNames: [] },
          { key: "step-3", linkedIngredientNames: ["Smoked paprika"] },
        ],
        unreferencedIngredientNames: ["Tomato sauce"],
        canLink: true,
        onLinkIngredients: noop,
        onSuggestLinks: noop,
      }}
    />
  ),
};

const linkingStepBodies = [
  "Season the chicken with salt and smoked paprika.",
  "Sear in the olive oil until golden, about 6 minutes.",
  "Stir in the tomato sauce and simmer.",
];

const linkingIngredientNames = ["Chicken thighs", "Olive oil", "Tomato sauce", "Smoked paprika"];

/** The linking walk-through open over the form (#1056): the
 * wrapper plays the host's part — its walk position and its
 * per-step link sets — so the checks toggle and the steps
 * advance. */
function IngredientLinkingStory() {
  const [stepIndex, setStepIndex] = useState(0);
  const [links, setLinks] = useState<Record<number, string[]>>({
    0: ["ing-1", "ing-4"],
    1: ["ing-2"],
    2: [],
  });
  const checkedIds = links[stepIndex] ?? [];
  return (
    <FormHarness
      submitLabel="Create Recipe"
      ingredientLinking={{
        stepIndex,
        stepCount: linkingStepBodies.length,
        stepBody: linkingStepBodies[stepIndex] ?? "",
        ingredients: linkingIngredientNames.map((name, index) => ({
          id: `ing-${index + 1}`,
          name,
          checked: checkedIds.includes(`ing-${index + 1}`),
        })),
        onToggleIngredient: (id) => {
          setLinks((current) => {
            const stepLinks = current[stepIndex] ?? [];
            return {
              ...current,
              [stepIndex]: stepLinks.includes(id)
                ? stepLinks.filter((link) => link !== id)
                : [...stepLinks, id],
            };
          });
        },
        onPreviousStep: () => {
          setStepIndex((index) => Math.max(0, index - 1));
        },
        onNextStep: () => {
          setStepIndex((index) => Math.min(linkingStepBodies.length - 1, index + 1));
        },
        onDone: noop,
      }}
    />
  );
}

export const IngredientLinking: Story = {
  render: () => <IngredientLinkingStory />,
};
