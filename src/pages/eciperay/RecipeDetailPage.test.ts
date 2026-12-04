/* eslint-disable max-lines -- one test suite per module; its cases share fixtures and helpers and read as a single spec (#902 T4) */
/**
 * Contract test for RecipeDetailPage (spudly/design-system#49,
 * wave A): Eciperay's recipe detail screen as a controlled DS page
 * component, following the RecipesPage pilot.
 *
 * The invariants pinned here are the ones the Eciperay rewire will
 * depend on, and each is a per-literal property of the source:
 * 1. The component is exported from the pages barrel index, and
 *    the view imports nothing from an app package and runs no
 *    queries or mutations — business logic stays app-side.
 * 2. The loading member of the props union renders only the
 *    a centered Spinner (Center + Spinner), before (and instead of) the chrome — the app
 *    screen's gate replaces the whole screen, and it has no
 *    distinct not-found state to model.
 * 3. Every section renders inside the single ScrollRegion; the
 *    details panel renders below Start Cooking (#721 fidelity
 *    round — Stephen's ruling that anything not in the visual
 *    direction image moves below Start Cooking, superseding the
 *    #71 pinned chrome). The version picker and
 *    the CandidateList activation contract were removed in #936;
 *    versions render as history rows with per-row Restore.
 * 4. The sections render in the order the tabs had (overview,
 *    ingredients, instructions, cook history, nutrition), each
 *    section panel opening with its own heading carrying the
 *    tab's label (the canonical SectionHeading carries no
 *    padding, so the heading renders inside its panel, whose
 *    inset it takes); the tab state is gone from the contract.
 *    The scale option set moved with the page as a DS-owned
 *    constant with the app's keys and labels.
 * 5. The three render slots sit at the positions the app panels
 *    occupy today: the cook-log form replaces the "Log a cook"
 *    button while it renders content; sharing renders after the
 *    lifecycle section and before the tags; comments render in
 *    the overview panel after the ratings card.
 * 6. Optional content is omitted cleanly: no image, description,
 *    prep/cook stats, edit actions, lifecycle section,
 *    substitutions panel, or ratings card appears unless its
 *    data/callback is provided (no placeholder shells).
 * 7. No explicit lineHeight anywhere (the #162 rule).
 * 8. Stories exercise the states and the cook-log form slot, so
 *    Chromatic captures them.
 * 9. The print/share buttons name the icons module's "print" /
 *    "share" glyphs (#187; by name since #438 Part 4) through
 *    Button's icon slot — no emoji or text glyphs, no hand-drawn
 *    glyph components, no icon component crossing the slot.
 *
 * The #119 de-styling pass (recipes-detail tranche) rebuilt the
 * page as a composition of design-system components; invariants
 * about a widget's internals moved with the widget into its own
 * contract test (the Activate conditional to candidateList, the
 * nutrition union to nutritionPanel, the tag Badge form to
 * tagList, the preset-or-custom scale selector to
 * pageWebAria's PresetValueSelector pins). The pins below hold
 * the page-level contract: composition, ordering, slots, and
 * pass-throughs.
 *
 * #757 merged PublicRecipePage into this page: the props union
 * gained the public surface's notFound/unavailable members, and
 * the ready member split into owner and guest forms on the
 * `viewer` discriminator. The retired page's contract test was
 * deleted with it; its page-level invariants (error states and
 * copy, the CTA bar, the guest scroll sequence, the shared-shape
 * aliases, the shared-component treatments) are ported to the
 * guest-mode block at the bottom of this file.
 *
 * This is a source scan, not a render test, for the same reason as
 * the recipesPageAccessory block in src/pages/eciperay/RecipesPage.test.ts: the repo has no JS
 * renderer for these components (Chromatic screenshots in CI),
 * and the invariant is a per-literal property of the source.
 * Comments are stripped before scanning so prose cannot satisfy
 * the patterns.
 */
import "../../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { readRepoFile } from "../../../test/sourceRead.js";

const here = dirname(fileURLToPath(import.meta.url));
const pagesDir = join(here, "../../..", "src", "pages");
const source = readRepoFile("src/pages/eciperay/RecipeDetailPage.tsx");
const stories = readRepoFile("src/pages/eciperay/RecipeDetailPage.stories.tsx");
const index = readRepoFile("src/pages/index.ts");

// Strip block and line comments so documented patterns in prose
// cannot pass the scan.
const code = source.replaceAll(/\/\*[\s\S]*?\*\//g, "").replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
const storiesCode = stories
  .replaceAll(/\/\*[\s\S]*?\*\//g, "")
  .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");

void test("RecipeDetailPage is exported from the pages barrel", () => {
  assert.match(index, /RecipeDetailPage,/, "index.ts must export RecipeDetailPage");
  assert.match(
    index,
    /from "\.\/eciperay\/RecipeDetailPage\.js"/,
    "the export must come from ./RecipeDetailPage.js",
  );
  assert.match(code, /export function RecipeDetailPage/);
});

void test("the view imports no app package and runs no data hooks", () => {
  assert.ok(!code.includes("@eciperay"), "the view must not import an app package");
  assert.ok(!code.includes("useQuery"), "the view must not fetch (queries stay app-side)");
  assert.ok(!code.includes("useMutation"), "the view must not mutate (mutations stay app-side)");
  assert.ok(!code.includes("@tanstack"), "no react-query in the view");
});

void test("the fixed-shell frame is inlined with its platform split (#547, #741)", () => {
  // #741 inlined the retired ScreenShell into this page (its
  // only page consumer): the loading and owner forms render
  // through the page-local frame, which carries the #547 split
  // — the web branch grows only, the native branch keeps
  // flex: 1's grow/shrink translation, both surface-painted.
  assert.match(code, /function RecipeDetailFrame/);
  assert.match(code, /<Col grow backgroundColor="\$surface">/);
  assert.match(code, /<Col grow shrink backgroundColor="\$surface">/);
  assert.ok(!code.includes("ScreenShell"), "the retired ScreenShell widget stays retired");
  assert.equal(
    code.split("<RecipeDetailFrame>").length - 1,
    2,
    "the frame wraps exactly the loading and owner compositions",
  );
});

void test("the loading state renders only the spinner shell", () => {
  assert.match(
    code,
    /export type RecipeDetailPageProps =\s*\| \{ state: "loading"; footer\?: BigFooterData \}\s*\| \{ state: "notFound"; footer\?: BigFooterData \}\s*\| \{ state: "unavailable"; footer\?: BigFooterData \}\s*\| RecipeDetailPageReadyProps;/,
    "the props must be the loading | notFound | unavailable | ready union (#757)",
  );
  const loadingAt = code.indexOf('props.state === "loading"');
  const chromeAt = code.indexOf("<DetailsPanel");
  assert.ok(loadingAt !== -1, "the component must branch on the loading state");
  assert.ok(loadingAt < chromeAt, "the loading branch must come before the chrome render");
  assert.match(
    code,
    /<LoadingScope active>[\s\S]*?<SkeletonBone/,
    "the loading shell renders the skeleton composition in a LoadingScope (#278 tranche 4) — the metadata badge's slot is a pill bone (#743)",
  );
  assert.ok(!code.includes("Spinner"), "the loading state renders skeletons, not a Spinner (#278)");
});

void test("the details panel sits below Start Cooking inside a single scroll region (#721 fidelity round)", () => {
  // Stephen's ruling: anything not in the visual direction image
  // moves below Start Cooking, inside the scroll region (no
  // pinned chrome). The status badge that once headed the
  // details panel left with recipe status in #955.
  const readyCode = code.replace(
    /if \(props\.state === "loading"\) \{[\s\S]*?(?=\n {2}return \(\n {4}<BigFooterShell footer=\{props\.footer\} scrollMode="content">\n {6}<RecipeDetailFrame>)/,
    "",
  );
  const scrollAt = readyCode.indexOf("<ScrollRegion>");
  assert.ok(scrollAt !== -1, "the sections render in the ScrollRegion");
  assert.equal(
    readyCode.split("<ScrollRegion").length - 1,
    1,
    "exactly one ScrollRegion: the ready page's section scroll",
  );
  const panelAt = readyCode.indexOf("<OverviewPanel");
  assert.ok(panelAt > scrollAt, "the sections render inside the scroll region");
  const startAt = readyCode.indexOf("<StartCookingPanel");
  const detailsAt = readyCode.indexOf("<DetailsPanel");
  assert.ok(startAt > scrollAt, "Start Cooking renders inside the scroll region");
  assert.ok(detailsAt > startAt, "the details render below Start Cooking");
  const detailsSpan = readyCode.slice(
    readyCode.indexOf("function DetailsPanel"),
    readyCode.indexOf("function IngredientsPanel"),
  );
  assert.ok(
    !detailsSpan.includes("<Toolbar>"),
    "the details panel carries no status toolbar (#955)",
  );
});

void test("there are no tabs: every section renders in one scroll, in tab order, under its heading (#71)", () => {
  assert.ok(!code.includes("<Tabs"), "the page must not render a tab bar");
  assert.ok(!code.includes("activeTab"), "the tab state left the contract");
  assert.ok(!code.includes("onTabChange"), "the tab-change callback left the contract");
  assert.ok(
    !code.includes("RecipeDetailPageTab"),
    "the tab type left the contract (and the pages index must not export it)",
  );
  assert.ok(
    !index.includes("RecipeDetailPageTab"),
    "the pages index must not export the removed tab type",
  );
  // First-occurrence order pins both orderings at once: the
  // panels render in tab order in the page body, and each
  // section's heading sits inside its own panel (the canonical
  // SectionHeading carries no padding of its own, so it renders
  // inside the panel Col whose inset it takes — the panel
  // definitions precede the page body, and Nutrition's section
  // stack is composed in the body, its heading before the panel).
  const sequence = [
    '<SectionHeading icon="list">Ingredients</SectionHeading>',
    "<SectionHeading>Instructions</SectionHeading>",
    "<SectionHeading>History</SectionHeading>",
    "<OverviewPanel",
    "<IngredientsPanel",
    "<InstructionsPanel",
    "<HistoryPanel",
    "<SectionHeading>Nutrition</SectionHeading>",
    "<NutritionPanel",
  ];
  // The ordering is the ready layout's: the loading branch
  // (a separate union state, #278 tranche 4) renders its own
  // headings in the same order but is excised here, as above.
  const readyCode = code.replace(
    /if \(props\.state === "loading"\) \{[\s\S]*?(?=\n {2}return \(\n {4}<BigFooterShell footer=\{props\.footer\} scrollMode="content">\n {6}<RecipeDetailFrame>)/,
    "",
  );
  let lastAt = -1;
  for (const marker of sequence) {
    const at = readyCode.indexOf(marker);
    assert.ok(at > lastAt, `${marker} must render after the previous marker`);
    lastAt = at;
  }
});

void test("the version picker and CandidateList activation contract are removed (#936)", () => {
  assert.ok(!code.includes("onSelectVersion"), "the picker callback left the contract");
  assert.ok(!code.includes("selectedVersionId"), "the picker selection left the contract");
  assert.ok(!code.includes("CandidateList"), "the page no longer composes CandidateList");
  assert.ok(!code.includes("onActivateCandidatePress"), "the activation intent left the contract");
  assert.ok(
    !code.includes("activationConfirmation"),
    "the activation confirmation is replaced by restoreConfirmation",
  );
  assert.ok(!index.includes("RecipeDetailPageVersion,"), "the picker version type left the barrel");
});

void test("recipe status is removed from the page entirely (#955)", () => {
  assert.ok(!code.includes("STATUS_BADGES"), "the status badge map import is gone");
  assert.ok(!code.includes("RecipeStatusBadge"), "the status badge component is gone");
  assert.ok(!code.includes("status: string"), "no status prop remains on the owner ready props");
  assert.ok(
    !existsSync(join(pagesDir, "shared", "recipeStatusBadges.ts")),
    "the shared recipeStatusBadges map is deleted with its last consumer",
  );
  assert.ok(!code.includes("isStatusChangePending"), "the status-mutation pending flag is gone");
  assert.ok(!code.includes("onMarkPerfectedPress"), "the Mark perfected intent is gone");
  assert.ok(!code.includes("onAbandonPress"), "the Abandon intent is gone");
  assert.ok(!code.includes("Mark perfected"), "no Mark perfected affordance renders");
});

void test("the cook-log form data replaces the Log a cook button while the form is open (#687)", () => {
  assert.match(code, /cookLogForm\?: RecipeDetailPageCookLogForm \| null;/);
  assert.doesNotMatch(code, /renderCookLogForm/, "the renderCookLogForm slot is removed (#687)");
  assert.match(
    code,
    /const form = history\.cookLogForm \? \(/,
    "the form renders from the history data and its presence decides the button swap",
  );
  assert.match(code, /<RatingForm/, "the page renders the DS RatingForm itself");
  // The form is keyed to the current version so its local draft
  // remounts (resets) on a current-version change instead of
  // leaking into another version's onSubmit (CodeRabbit review
  // on #691, carried from the removed selectedVersionId key).
  assert.match(code, /<RatingForm\s+key=\{currentVersionId\}/);
  assert.match(code, /form \?\? \(/);
  const formBranchAt = code.indexOf("form ??");
  const buttonAt = code.indexOf("Log a cook", formBranchAt);
  assert.ok(buttonAt > formBranchAt, "the Log a cook button is the else-branch of the form slot");
  // #266: entries also carry an optional Delete action — the history
  // props declare the callback, the button renders only with it,
  // pressing reports the entry id, and a story passes it.
  assert.match(code, /onDeleteCookLogPress\?: \(cookLogId: string\) => void;/);
  assert.match(code, /history\.onDeleteCookLogPress\s*\?\s*\{\s*onDeletePress:/);
  assert.match(code, /history\.onDeleteCookLogPress\?\.\(log\.id\)/);
  assert.match(storiesCode, /onDeleteCookLogPress: \(\) => \{\s*\}/);
  // Each entry's Delete button needs an entry-specific accessible name
  // (position + date) — otherwise screen-reader button lists show
  // several identical "Delete" entries. The name is composed here
  // and crosses into LogEntryCard as its deleteAccessibilityLabel.
  assert.match(code, /history\.cookLogs\.map\(\(log, index\) =>/);
  assert.match(
    code,
    /deleteAccessibilityLabel: `Delete cook log \$\{index \+ 1\} from \$\{log\.dateLabel\}`/,
  );
});

void test("the sharing section renders after the lifecycle section and before the tags", () => {
  const lifecycleAt = code.indexOf("<LifecycleSection");
  const sharingAt = code.indexOf("{sharingControls}");
  const tagsAt = code.indexOf("<TagList");
  assert.ok(lifecycleAt !== -1, "the lifecycle section renders in the overview");
  assert.ok(sharingAt > lifecycleAt, "sharing renders after the lifecycle section");
  assert.ok(tagsAt > sharingAt, "the tags render after the sharing slot");
  assert.doesNotMatch(
    code,
    /renderSharingControls/,
    "the sharing render slot is removed (#682) — the data prop is the only path",
  );
  // #438 Part 3: the `sharing` data prop renders RecipeSharingView
  // at the same position.
  assert.match(
    code,
    /const sharingControls = sharing \? <RecipeSharingView \{\.\.\.sharing\} \/> : null;/,
    "the sharing data prop renders the view at the section's position",
  );
});

void test("the comments slot renders in the overview panel after the ratings card", () => {
  const ratingsAt = code.indexOf("<RatingsCard");
  const commentsAt = code.indexOf("{comments}", ratingsAt);
  assert.ok(ratingsAt !== -1, "the ratings card renders in the overview panel");
  assert.ok(commentsAt > ratingsAt, "comments render after the ratings card");
  // #438 Part 3: the `comments` data prop renders RecipeCommentsView
  // at the same position and takes precedence over the slot.
  assert.doesNotMatch(
    code,
    /renderComments/,
    "the comments render slot is removed (#682) — the data prop is the only path",
  );
  assert.match(
    code,
    /const comments = commentsData \? <RecipeCommentsView \{\.\.\.commentsData\} \/> : null;/,
    "the comments data prop renders the view at the section's position",
  );
});

void test("optional content is omitted cleanly, never rendered as a shell", () => {
  assert.match(code, /\{imageUrl \? <Thumbnail/, "the hero image renders only with an imageUrl");
  assert.match(code, /\{description \? <Text variant="body">/, "description renders when present");
  assert.ok(
    !code.includes("StatCard") && !code.includes("StatBand"),
    "the stat tiles are retired (#743) — the overview's MetadataBadge is the metadata presentation",
  );
  assert.match(code, /\{editHref \? \(\s*<Button[^>]*href=\{editHref\}/, "Edit is href-gated");
  assert.match(code, /\{editDraftHref \? \(\s*<Button[^>]*href=\{editDraftHref\}/, "Edit draft");
  assert.match(
    code,
    /lifecycle\.isEditable/,
    "the lifecycle section renders only when editable (#936: candidates removed)",
  );
  assert.match(
    code,
    /view\.substitutions && view\.substitutions\.length > 0/,
    "the substitutions panel renders only with substitutions",
  );
  assert.match(code, /\{tags\.length > 0 \? <TagList/, "the tag row renders only with tags");
});

void test("the create-a-draft action is an exempt callback, offered only with no existing draft (#357)", () => {
  // No existing draft = nothing to link to: the host CREATEs the draft (mutation), then navigates — Stephen's #248 ruling (1) exempts it, like onTweakManuallyPress; deliberately no createDraftHref.
  assert.match(code, /onCreateDraftPress\?: \(\) => void;/);
  assert.doesNotMatch(code, /createDraftHref/); // no href form for a draft that does not exist yet
  assert.match(
    code,
    /editDraftHref \? \([\s\S]*?href=\{editDraftHref\}[\s\S]*?: onCreateDraftPress \? \(\s*<Button[^>]*onPress=\{onCreateDraftPress\}/,
  );
  assert.match(storiesCode, /onCreateDraftPress: \(\) => \{\s*\}/);
});

void test("the tweak controls split on the #248 ruling: AI is a link, manual is an exempt callback", () => {
  // Pure navigation remodels to the href form ("Tweak with AI");
  // Stephen's #248 ruling (2026-10-29) EXEMPTS "Tweak manually":
  // its primary job is the mutation (create the draft, then open
  // the editor), so it stays a callback and the host does not
  // pre-create drafts.
  assert.match(code, /tweakAiHref\?: string;/);
  assert.match(code, /href=\{tweakAiHref\}/);
  assert.match(code, /onTweakManuallyPress\?: \(\) => void;/);
  assert.match(code, /onPress=\{onTweakManuallyPress\}/);
  assert.doesNotMatch(code, /tweakManuallyHref/);
});

void test("tags render through TagList (Badge's color form lives inside it, #211)", () => {
  assert.match(code, /<TagList tags=\{tags\} \/>/, "tags render as a TagList of the page's tags");
  assert.ok(!code.includes("{tag.color}22"), "the page must not re-implement the tag tint inline");
});

void test("the scale option set moved with the ingredients section", () => {
  for (const [value, label] of [
    ["0.5", "½×"],
    ["1", "1×"],
    ["2", "2×"],
    ["3", "3×"],
  ]) {
    assert.ok(
      code.includes(`{ value: "${value}", label: "${label}" }`),
      `SCALE_OPTIONS must include ${value} / ${label}`,
    );
  }
  assert.match(
    code,
    /<NumberStepper\s+label="Servings"\s+layout="inline"\s+value=\{view\.servings\}\s+min=\{1\}/,
    "the servings stepper mirrors the app's (label Servings, floor of 1) in the inline #73 layout",
  );
});

void test("nutrition models its three states as a union", () => {
  // The union lives with NutritionPanel (the extracted widget);
  // the page's contract name aliases it, so the app's contract
  // is unchanged. The union's members and the state branch are
  // pinned here against the component's source.
  const panelFile = join(here, "../../..", "src", "widgets", "data", "NutritionPanel.tsx");
  const nutritionPanel = readFileSync(panelFile, "utf8");
  assert.match(code, /RecipeDetailPageNutritionProps = NutritionPanelData;/);
  assert.match(nutritionPanel, /state: "unavailable";/, "unavailable is a union member");
  assert.match(nutritionPanel, /state: "ready";/, "ready is a union member");
  assert.match(nutritionPanel, /nutrition\.state === "unavailable"/, "branches on state");
});

void test("no explicit lineHeight anywhere in the file (#162)", () => {
  assert.ok(!code.includes("lineHeight"), "the view must not set lineHeight on any text or glyph");
});

void test("stories exercise the states and the cook-log form slot", () => {
  for (const name of [
    "Default",
    "Minimal",
    "CreateDraft",
    "Loading",
    "Ingredients",
    "Instructions",
    "CookHistory",
    "CookLogFormOpen",
    "VersionsHistory",
    "RestoreConfirmationOpen",
    "VersionsHistoryReadOnly",
    "Nutrition",
    // Guest mode (#757): the retired public page's story set,
    // ported — both CTA variants, the message states, the
    // minimal and ingredients-exercised guest treatments.
    "SignedOut",
    "SignedInNonOwner",
    "GuestInSlimBarShell",
    "CommentsAsData",
    "SignedOutMinimal",
    "SignedOutIngredients",
    "NotFound",
    "Unavailable",
  ]) {
    assert.match(
      storiesCode,
      new RegExp(`export const ${name}: Story`),
      `RecipeDetailPage.stories.tsx must export a ${name} story`,
    );
  }
  for (const state of ["notFound", "unavailable"]) {
    assert.match(
      storiesCode,
      new RegExp(`<RecipeDetailPage[^>]*state="${state}"[^>]*/>`),
      `a story must render the ${state} union member (#757)`,
    );
  }
  assert.match(
    storiesCode,
    /contextualHeader=\{\{/,
    "a story must compose the slim contextual header over the guest page (#974)",
  );
  assert.match(storiesCode, /comments: \{/, "a story must pass comments as data (#130 T7)");
  assert.match(
    storiesCode,
    /cookLogForm: \{/,
    "a story must pass the cook-log form data for the open form",
  );
  assert.doesNotMatch(
    storiesCode,
    /renderSharingControls/,
    "no story passes the removed sharing slot (#682)",
  );
  assert.match(
    storiesCode,
    /<RecipeDetailPage[^>]*state="loading"[^>]*\/>/,
    "the Loading story must render the loading props member",
  );
});

void test("the restore confirmation mirrors the other confirmations' contract (#936)", () => {
  assert.match(
    code,
    /restoreConfirmation\?: RecipeDetailPageConfirmation \| null;/,
    "the ready props carry restoreConfirmation in the shared confirmation type",
  );
  assert.match(
    code,
    /\{props\.restoreConfirmation \? \(\s*<ConfirmActionView \{\.\.\.props\.restoreConfirmation\} \/>\s*\) : null\}/,
    "a provided restoreConfirmation renders ConfirmActionView beside the page shell",
  );
  const cookLogAt = code.indexOf("<ConfirmActionView {...props.cookLogDeleteConfirmation} />");
  const restoreAt = code.indexOf("<ConfirmActionView {...props.restoreConfirmation} />");
  const nutritionAt = code.indexOf("<ConfirmActionView {...props.nutritionNotice} />");
  assert.ok(cookLogAt !== -1 && restoreAt > cookLogAt, "restore renders after cook-log delete");
  assert.ok(nutritionAt > restoreAt, "restore renders before the nutrition notice");
  assert.match(
    storiesCode,
    /export const RestoreConfirmationOpen: Story/,
    "a story exercises the restore confirmation open over the page",
  );
  assert.match(
    storiesCode,
    /restoreConfirmation: \{\s*open: true,/,
    "the story passes the confirmation open, in the host view-model shape",
  );
  assert.match(
    storiesCode,
    /confirmTone: "primary" as const,/,
    "the story's restore confirmation uses the primary tone (reversible action)",
  );
});

void test("the overview follows the recipe-detail visual direction (#721)", () => {
  // The new optional overview props: category + total time for
  // the pill, the cooking tip line — all app-supplied strings.
  assert.match(code, /categoryLabel\?: string;/);
  assert.match(code, /totalTimeLabel\?: string;/);
  assert.match(code, /cookingTipLabels\?: string\[\];/);
  assert.ok(!code.includes("cookingTipLabel?:"), "the singular tip prop is removed (#918)");
  // The metadata pill under the hero: the reusable MetadataBadge
  // widget (extracted from this page file at Stephen's PR #730
  // review), parts composed in the direction's order.
  assert.match(code, /<MetadataBadge/);
  assert.match(code, /servingsLabel \? `Serves \$\{servingsLabel\}` : undefined/);
  // The title is the serif display variant, bare (no CardStack).
  assert.match(code, /<Text variant="display">\{title\}<\/Text>/);
  assert.ok(!code.includes("CardStack"), "the title's CardStack wrapper is dropped (#721)");
  assert.ok(!code.includes('variant="formTitle"'), "the title no longer uses formTitle (#721)");
  // Start Cooking (#721 fidelity round): a fully rounded pill,
  // full width (grow, no web cap), at the end of the in-image
  // flow — its color is the theme primary (burnt orange #b13f13
  // in Warm Harvest, pinned in tamagui.config.test.ts).
  assert.match(
    code,
    /<Button variant="primary" grow borderRadius=\{tokens\.radii\.full\} href=\{cookingHref\}>/,
  );
  // The tip lines centered under the action, italic, in the
  // muted-green accent ink — one line per entry of the plural
  // prop, in array order; an absent/empty list renders nothing.
  assert.match(code, /\(cookingTipLabels \?\? \[\]\)\.map\(\(tip, index\) =>/);
  assert.match(
    storiesCode,
    /cookingTipLabels: \[/,
    "the story passes multiple tips through the plural prop",
  );
  // Ingredients heading carries the list icon; instructions use
  // StepList's numeral presentation.
  assert.match(code, /<SectionHeading icon="list">Ingredients<\/SectionHeading>/);
  assert.match(code, /<StepList\s+presentation="numeral"/);
  // The in-image flow order (#721 fidelity round): overview
  // (hero/pill/title/description), ingredients, instructions,
  // Start Cooking — then the details panel with everything else.
  const flow = [
    "<OverviewPanel",
    "<IngredientsPanel",
    "<InstructionsPanel",
    "<StartCookingPanel",
    "<DetailsPanel",
  ];
  let last = -1;
  for (const marker of flow) {
    const at = code.indexOf(
      marker,
      code.indexOf("<ScrollRegion>", code.indexOf("export function RecipeDetailPage")),
    );
    assert.ok(at > last, `${marker} must render in the in-image flow order`);
    last = at;
  }
});

void test("print/share name the icons module's Feather icons, not text glyphs (#187, #438 Part 4)", () => {
  for (const [name, component] of [
    ["print", "PrintIcon"],
    ["share", "ShareIcon"],
  ] as const) {
    assert.match(
      code,
      new RegExp(`icon="${name}"`),
      "the button's icon slot takes the name as data",
    );
    assert.ok(
      !code.includes(component),
      `the page must not reference the ${component} component — names only (#438 Part 4)`,
    );
  }
  assert.ok(!code.includes("🖨") && !code.includes("↗"), "no emoji/text glyph button labels");
  assert.ok(!code.includes("PrinterGlyph") && !code.includes("ShareGlyph"), "no hand-drawn glyphs");
});

// ---------------------------------------------------------------------------
// Guest mode (#757): the invariants the retired PublicRecipePage's
// contract test pinned, carried onto the merged page — the error
// states and their verbatim copy, the CTA bar, the guest scroll
// sequence, the shared-shape reuse, and the shared-component
// treatments. The guest branch is excised from the owner tests
// above by their loading-branch excision (it sits between the
// loading branch and the owner destructure), so its pins scope
// to the branch text itself.
// ---------------------------------------------------------------------------

const ratingsCardCode = readRepoFile("src/widgets/data/RatingsCard.tsx")
  .replaceAll(/\/\*[\s\S]*?\*\//g, "")
  .replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
const guestAt = code.indexOf("if (isGuestReadyProps(props))");
const guestCode = code.slice(guestAt, code.indexOf("const { status, versions"));

void test("guest mode: the error states branch before both ready forms (#757)", () => {
  const notFoundAt = code.indexOf('props.state === "notFound"');
  const unavailableAt = code.indexOf('props.state === "unavailable"');
  const loadingAt = code.indexOf('props.state === "loading"');
  assert.ok(loadingAt !== -1 && notFoundAt > loadingAt, "notFound branches after loading");
  assert.ok(unavailableAt > notFoundAt, "unavailable branches after notFound");
  assert.ok(guestAt > unavailableAt, "the guest branch comes after the error states");
  assert.match(
    code,
    /props\.viewer === "signedIn" \|\| props\.viewer === "signedOut"/,
    "the guest guard discriminates on the two guest viewer values",
  );
  assert.match(code, /<MessageCard title=\{NOT_FOUND_TITLE\} message=\{NOT_FOUND_MESSAGE\} \/>/);
  assert.match(
    code,
    /<MessageCard title=\{UNAVAILABLE_TITLE\} message=\{UNAVAILABLE_MESSAGE\} \/>/,
  );
});

void test("guest mode: the error copy is the web surface's verbatim copy (#757)", () => {
  for (const copy of [
    'NOT_FOUND_TITLE = "Recipe not found"',
    'NOT_FOUND_MESSAGE = "This recipe may be private or no longer available."',
    'UNAVAILABLE_TITLE = "Recipe unavailable"',
    'UNAVAILABLE_MESSAGE = "This recipe link is invalid or has expired."',
  ]) {
    assert.ok(code.includes(copy), `the page must carry ${copy}`);
  }
});

void test("guest mode: one ScrollShell inside the landmark, sections in the public tab order (#757)", () => {
  assert.equal(
    guestCode.split("<ScrollShell").length - 1,
    1,
    "exactly one ScrollShell: the guest page's single section scroll",
  );
  assert.match(
    guestCode,
    /<MainLandmark>[\s\S]*?<ScrollShell measure="page">/,
    "the guest scroll renders inside the page's main landmark (#366/#473) at the standard 1200px page measure (#974 — the 768px legacy cap is gone)",
  );
  const sequence = [
    "<OverviewSection",
    "<SectionHeading>Ingredients</SectionHeading>",
    "<IngredientsSection",
    "<SectionHeading>Instructions</SectionHeading>",
    "<InstructionsSection",
    "<TagList",
    "<RatingsCard",
    "{comments}",
    "<GuestTipLines",
  ];
  let lastAt = -1;
  for (const marker of sequence) {
    const at = guestCode.indexOf(marker);
    assert.ok(at > lastAt, `guest sections must render in tab order: ${marker} after the previous`);
    lastAt = at;
  }
  const scrollAt = guestCode.indexOf("<ScrollShell");
  assert.ok(
    guestCode.indexOf("<OverviewSection") > scrollAt,
    "the sections render inside the scroll shell",
  );
  assert.ok(!guestCode.includes("CtaBar"), "no CTA bar renders in the guest composition (#974)");
});

void test("guest mode: the overview carries the plural cooking tips, one italic line each (#939)", () => {
  // The guest overview gains the same plural tip prop as the
  // owner overview (#918): app-supplied strings, one centered
  // italic accent line per entry under the overview panel, in
  // array order; an absent/empty list renders nothing.
  assert.match(code, /cookingTipLabels\?: string\[\];/);
  assert.match(
    code,
    /\(cookingTipLabels \?\? \[\]\)\.map\(\(tip, index\) =>/,
    "the guest overview maps the plural prop to one line per tip",
  );
  assert.match(
    storiesCode,
    /cookingTipLabels: \[\s*"Tip: Let the chicken rest 5 minutes before slicing\.",/,
    "the guest story passes multiple tips through the plural prop",
  );
});

void test("guest mode: no CTA bar anywhere — the card is removed, not relocated (#974)", () => {
  // Stephen's decision (2026-12-03): the sign-up / save-a-copy /
  // get-the-app card is deleted from the guest composition
  // altogether. The view-model, its labels, and its intents all
  // left the contract with it.
  for (const gone of [
    "RecipeDetailPageCtas",
    "CtaBar",
    "SIGN_UP_LABEL",
    "CLONE_LABEL",
    "SAVE_COPY_LABEL",
    "GET_APP_LABEL",
    "onSignUpPress",
    "onClonePress",
    "onGetAppPress",
  ]) {
    assert.ok(!code.includes(gone), `the page must not carry ${gone} (#974)`);
  }
  assert.ok(
    !storiesCode.includes("ctas:"),
    "the guest stories pass no CTA view-model (#974)",
  );
});

void test("guest mode: the instructions take the numeral presentation, like the owner form (#974)", () => {
  const sectionAt = code.indexOf("function InstructionsSection");
  const span = code.slice(sectionAt, code.indexOf("function isGuestReadyProps"));
  assert.match(
    span,
    /presentation="numeral"/,
    "the guest StepList opts into the #721 numeral presentation",
  );
  assert.match(span, /number: step\.stepNumber/, "each step carries its own number");
});

void test("guest mode: the shared shapes are reused, not re-declared (#757)", () => {
  assert.match(
    code,
    /export type RecipeDetailPageRatings = RatingsCardRatings;/,
    "the ratings view-model is RatingsCard's, aliased — both forms share it",
  );
  assert.match(
    code,
    /export type RecipeDetailPageComments = RecipeCommentsViewProps;/,
    "the comments view-model is the view's props, aliased (#130 T7)",
  );
  assert.match(
    code,
    /viewer: "signedIn" \| "signedOut";/,
    "the guest form's viewer names the two guest treatments",
  );
  assert.match(
    code,
    /overview: RecipeDetailPageGuestOverviewProps;/,
    "the guest ready props carry the guest overview shape",
  );
  assert.match(code, /ingredients: RecipeDetailPageIngredientsProps;/);
  assert.match(code, /instructions: RecipeDetailPageInstructionsProps;/);
  assert.match(code, /comments\?: RecipeDetailPageComments \| null;/);
  assert.match(
    ratingsCardCode,
    /\{ratings\.viewer \? \(/,
    "the viewer star input renders only with a viewer (signed out hides it)",
  );
});

void test("guest mode: no status badge on the guest overview (#735, #757)", () => {
  const sectionAt = code.indexOf("function OverviewSection");
  const span = code.slice(sectionAt, code.indexOf("function IngredientsSection"));
  assert.ok(!span.includes("status"), "the guest overview carries no status");
});

void test("guest mode: the message shell is the shared MessageCard (#341, #757)", () => {
  // The guest CTA bar is gone (#974 — pinned by the no-CTA-bar
  // test above), so the equal-sizing ButtonRow contract went
  // with it; what remains of this test's claim is the message
  // shell: the not-found / unavailable states render through
  // the shared MessageCard, and the page still sizes no buttons
  // of its own.
  assert.ok(
    code.includes('import { ButtonRow } from "../../widgets/actions/ButtonRow.js";'),
    "the page imports the library ButtonRow",
  );
  assert.ok(
    code.includes('import { MessageCard } from "../../widgets/content/MessageCard.js";'),
    "the page imports the library MessageCard",
  );
  assert.match(
    code,
    /<MessageCard title=\{NOT_FOUND_TITLE\} message=\{NOT_FOUND_MESSAGE\} \/>/,
    "the not-found state renders through the shared MessageCard",
  );
  assert.match(
    code,
    /<MessageCard title=\{UNAVAILABLE_TITLE\} message=\{UNAVAILABLE_MESSAGE\} \/>/,
    "the unavailable state renders through the shared MessageCard",
  );
  assert.ok(
    !code.includes("cloneElement"),
    "the page must not size its own buttons (ButtonRow owns the cloneElement sizing)",
  );
  assert.ok(
    !code.includes('from "tamagui"'),
    "the page imports no tamagui primitives: every treatment it renders is a DS component's",
  );
});

void test("guest mode: the sections render through the shared library panels (#331, #757)", () => {
  for (const panel of ["RecipeOverviewPanel", "RecipeIngredientsPanel"]) {
    assert.ok(
      code.includes(`import { ${panel} } from "../../views/eciperay/${panel}.js";`),
      `the page imports the library ${panel}`,
    );
  }
  assert.ok(
    code.includes('import { StepList } from "../../widgets/data/StepList.js";'),
    "the page imports the library StepList",
  );
  assert.match(code, /<RecipeIngredientsPanel ingredients=\{ingredients\} \/>/);
  assert.match(
    code,
    /label: `Step \$\{step\.stepNumber\}`/,
    "the page composes each step's Step N label (#747)",
  );
});

// ---------------------------------------------------------------------------
// Versions-history behavior tests (#936): rendered-output and
// element-tree checks — these do NOT read source files. The SSR
// cases render the built page; the callback case walks the
// element tree the page function returns, expanding the
// hook-free history panel, and presses the Restore buttons it
// finds there.
// ---------------------------------------------------------------------------

type BehaviorElement = { type: unknown; props: Record<string, unknown> };

function findBehaviorElements(node: unknown, out: BehaviorElement[] = []): BehaviorElement[] {
  if (node === null || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    for (const child of node) findBehaviorElements(child, out);
    return out;
  }
  const element = node as BehaviorElement;
  if ("type" in element && "props" in element) {
    out.push(element);
    findBehaviorElements(element.props.children, out);
  }
  return out;
}

const behaviorVersions = [
  {
    id: "version-3",
    versionNumber: 3,
    changeSummary: "Sear the chicken harder",
    dateLabel: "Oct 12, 2026",
    isCurrent: true,
  },
  { id: "version-2", versionNumber: 2, changeSummary: "Initial import", dateLabel: "Sep 28, 2026" },
  { id: "version-1", versionNumber: 1, dateLabel: "Sep 20, 2026" },
];

function behaviorOwnerProps(extra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    state: "ready",
    overview: {
      title: "Tuscan Chicken",
      servingsLabel: "4",
      cookingHref: "/recipes/1/cook",
      tags: [],
    },
    ingredients: {
      servings: 4,
      onServingsChange: () => {
        /* noop */
      },
      scaleValue: "1",
      onScaleChange: () => {
        /* noop */
      },
      ingredients: [],
    },
    instructions: { instructions: [] },
    history: { cookLogs: [] },
    nutrition: {
      state: "unavailable",
      onEstimatePress: () => {
        /* noop */
      },
    },
    ...extra,
  };
}

let behaviorRuntimePromise: Promise<Record<string, unknown>> | undefined;
function loadBehaviorRuntime(): Promise<Record<string, unknown>> {
  behaviorRuntimePromise ??= (async () => {
    const { makeRenderToHtml } = await import("../../../test/wholePageFlow.js");
    const reactModule = (await import("react")) as { default: unknown };
    const React = reactModule.default as { createElement: (...args: unknown[]) => unknown };
    const serverModule = (await import("react-dom/server")) as Record<string, unknown>;
    const { TamaguiProvider } = (await import("tamagui")) as Record<string, unknown>;
    const { loadInternalDist } = await import("../../../test/internalDist.js");
    const dist: Record<string, unknown> = await loadInternalDist();
    const pages = (await import("../../../dist/pages/eciperay/RecipeDetailPage.js")) as Record<
      string,
      unknown
    >;
    const runtime: Record<string, unknown> = {
      React,
      renderToString: serverModule.renderToString,
      TamaguiProvider,
      ...dist,
      RecipeDetailPage: pages.RecipeDetailPage,
    };
    runtime.renderToHtml = makeRenderToHtml(() => Promise.resolve(runtime));
    return runtime;
  })();
  return behaviorRuntimePromise;
}

void test("behavior: version rows render in History with summary, date fallback, and the Current marker (#936)", async () => {
  const runtime = await loadBehaviorRuntime();
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const html = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorOwnerProps({
        versionHistory: {
          versions: behaviorVersions,
          onRestoreVersionPress: () => {
            /* noop */
          },
        },
      }),
    ),
  );
  assert.ok(html.includes("History"), "the section is headed History");
  assert.ok(html.includes("v3 — Sear the chicken harder"), "the current row shows its edit name");
  assert.ok(html.includes("v2 — Initial import"), "a non-current row shows its edit name");
  assert.ok(
    html.includes("v1 — Sep 20, 2026"),
    "a row without an edit name falls back to its date",
  );
  assert.ok(html.includes("Current"), "the current version is marked");
  assert.ok(html.includes("Restore version 2"), "a non-current row carries a Restore action");
  assert.ok(html.includes("Restore version 1"), "the oldest row carries a Restore action");
  assert.ok(!html.includes("Restore version 3"), "the current row carries no Restore action");
});

void test("behavior: read-only version history renders rows without Restore actions (#936)", async () => {
  const runtime = await loadBehaviorRuntime();
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const html = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorOwnerProps({
        versionHistory: { versions: behaviorVersions },
      }),
    ),
  );
  assert.ok(html.includes("v2 — Initial import"), "rows still render without a restore callback");
  assert.ok(html.includes("Current"), "the current marker still renders");
  assert.ok(!html.includes("Restore version"), "no Restore actions render in the read-only form");
});

void test("behavior: pressing Restore reports the version id, and an open restoreConfirmation renders its dialog (#936)", async () => {
  const runtime = await loadBehaviorRuntime();
  const Page = runtime.RecipeDetailPage as (props: Record<string, unknown>) => unknown;
  const restored: string[] = [];
  const tree = Page(
    behaviorOwnerProps({
      versionHistory: {
        versions: behaviorVersions,
        onRestoreVersionPress: (versionId: string) => {
          restored.push(versionId);
        },
      },
    }),
  );
  const historyPanel = findBehaviorElements(tree).find(
    (element) => element.props.versionHistory !== undefined,
  );
  assert.ok(historyPanel, "the page renders a history panel carrying versionHistory");
  const panelTree = (historyPanel.type as (props: Record<string, unknown>) => unknown)(
    historyPanel.props,
  );
  const rowsElement = findBehaviorElements(panelTree).find(
    (element) => element.props.versionHistory !== undefined && element !== historyPanel,
  );
  assert.ok(rowsElement, "the history panel renders the version rows");
  const rowsTree = (rowsElement.type as (props: Record<string, unknown>) => unknown)(
    rowsElement.props,
  );
  const restoreButtons = findBehaviorElements(rowsTree).filter(
    (element) =>
      typeof element.props.accessibilityLabel === "string" &&
      element.props.accessibilityLabel.startsWith("Restore version"),
  );
  assert.equal(restoreButtons.length, 2, "exactly the two non-current rows carry Restore buttons");
  for (const button of restoreButtons) {
    (button.props.onPress as () => void)();
  }
  assert.deepEqual(
    restored,
    ["version-2", "version-1"],
    "each Restore press reports its version id",
  );
  // The confirmation dialog itself renders through a portal,
  // so its title is not in SSR output; the page-level behavior
  // is that the tree carries a confirmation element with the
  // host's restoreConfirmation props verbatim.
  const confirmTree = Page(
    behaviorOwnerProps({
      versionHistory: {
        versions: behaviorVersions,
        onRestoreVersionPress: () => {
          /* noop */
        },
      },
      restoreConfirmation: {
        open: true,
        onOpenChange: () => {
          /* noop */
        },
        title: "Restore this version?",
        description: "v2: Initial import becomes the current version.",
        confirmLabel: "Restore",
        confirmTone: "primary" as const,
        cancelLabel: "Cancel",
        onConfirm: () => {
          /* noop */
        },
      },
    }),
  );
  const confirmation = findBehaviorElements(confirmTree).find(
    (element) => element.props.title === "Restore this version?",
  );
  assert.ok(confirmation, "the page renders the restore confirmation from its data prop");
  assert.equal(confirmation.props.open, true, "the confirmation carries the host's open flag");
  assert.equal(
    confirmation.props.confirmLabel,
    "Restore",
    "the confirmation carries its confirm label",
  );
});

// ---------------------------------------------------------------------------
// Attribution behavior tests (#945): rendered-output checks on
// the SSR HTML — these do NOT read source files. The linked
// form must render a real anchor whose text is the label (the
// label is the link's accessible name); the text-only form
// renders the label with no anchor; an absent or null
// attribution renders nothing. Both page forms are covered.
// ---------------------------------------------------------------------------

const behaviorAttributionHref = "https://example.com/recipes/tuscan-chicken";
const behaviorAttributionLinkLabel = "Recipe from Example Kitchen";
const behaviorAttributionTextLabel = "From The Weeknight Cookbook by A. Cook";

function behaviorOwnerPropsWithOverview(
  overviewExtra: Record<string, unknown>,
): Record<string, unknown> {
  const props = behaviorOwnerProps();
  props.overview = {
    ...(props.overview as Record<string, unknown>),
    ...overviewExtra,
  };
  return props;
}

function behaviorGuestProps(overviewExtra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    state: "ready",
    viewer: "signedOut",
    overview: {
      title: "Tuscan Chicken",
      servingsLabel: "4",
      tags: [],
      ...overviewExtra,
    },
    ingredients: {
      servings: 4,
      onServingsChange: () => {
        /* noop */
      },
      scaleValue: "1",
      onScaleChange: () => {
        /* noop */
      },
      ingredients: [],
    },
    instructions: { instructions: [] },
  };
}

function assertAttributionLink(html: string, form: string): void {
  const hrefIndex = html.indexOf(`href="${behaviorAttributionHref}"`);
  assert.ok(hrefIndex !== -1, `${form}: the attribution renders an anchor with the source href`);
  const anchorEnd = html.indexOf("</a>", hrefIndex);
  assert.ok(
    html.slice(hrefIndex, anchorEnd).includes(behaviorAttributionLinkLabel),
    `${form}: the label is the link's text (its accessible name)`,
  );
}

function assertAttributionTextOnly(html: string, form: string): void {
  assert.ok(
    html.includes(behaviorAttributionTextLabel),
    `${form}: the text-only attribution label renders`,
  );
  assert.ok(
    !html.includes(behaviorAttributionHref),
    `${form}: no anchor carries the attribution when no href is passed`,
  );
}

function assertNoAttribution(html: string, form: string): void {
  assert.ok(
    !html.includes(behaviorAttributionLinkLabel) && !html.includes(behaviorAttributionTextLabel),
    `${form}: no attribution line renders`,
  );
}

void test("behavior: owner attribution with an href renders as a link named by its label (#945)", async () => {
  const runtime = await loadBehaviorRuntime();
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const html = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorOwnerPropsWithOverview({
        attribution: { label: behaviorAttributionLinkLabel, href: behaviorAttributionHref },
      }),
    ),
  );
  assertAttributionLink(html, "owner form");
});

void test("behavior: owner attribution without an href renders as plain text (#945)", async () => {
  const runtime = await loadBehaviorRuntime();
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const html = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorOwnerPropsWithOverview({
        attribution: { label: behaviorAttributionTextLabel },
      }),
    ),
  );
  assertAttributionTextOnly(html, "owner form");
});

void test("behavior: owner overview renders no attribution when it is absent or null (#945)", async () => {
  const runtime = await loadBehaviorRuntime();
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  assertNoAttribution(
    await renderToHtml(React.createElement(runtime.RecipeDetailPage, behaviorOwnerProps())),
    "owner form (absent)",
  );
  assertNoAttribution(
    await renderToHtml(
      React.createElement(
        runtime.RecipeDetailPage,
        behaviorOwnerPropsWithOverview({
          attribution: null,
        }),
      ),
    ),
    "owner form (null)",
  );
});

void test("behavior: guest attribution with an href renders as a link named by its label (#945)", async () => {
  const runtime = await loadBehaviorRuntime();
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const html = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorGuestProps({
        attribution: { label: behaviorAttributionLinkLabel, href: behaviorAttributionHref },
      }),
    ),
  );
  assertAttributionLink(html, "guest form");
});

void test("behavior: guest attribution without an href renders as plain text (#945)", async () => {
  const runtime = await loadBehaviorRuntime();
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const html = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorGuestProps({
        attribution: { label: behaviorAttributionTextLabel },
      }),
    ),
  );
  assertAttributionTextOnly(html, "guest form");
});

// ---------------------------------------------------------------------------
// Warnings behavior tests (#948): rendered-output checks on the
// SSR HTML — these do NOT read source files. The owner form
// renders the host-supplied warnings as a warning alert (the
// heading plus each line) above the overview; absent, null, or
// empty-lines warnings render nothing.
// ---------------------------------------------------------------------------

const behaviorWarningsHeading = "Recipe warnings";
const behaviorWarningLineOne = "Missing photo: this recipe has no hero image yet.";
const behaviorWarningLineTwo = "Nutrition has not been estimated for the current version.";

void test("behavior: owner warnings render the heading and each line above the overview (#948)", async () => {
  const runtime = await loadBehaviorRuntime();
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  const html = await renderToHtml(
    React.createElement(
      runtime.RecipeDetailPage,
      behaviorOwnerProps({
        warnings: {
          heading: behaviorWarningsHeading,
          lines: [behaviorWarningLineOne, behaviorWarningLineTwo],
        },
      }),
    ),
  );
  assert.ok(html.includes(behaviorWarningsHeading), "the warnings heading renders");
  assert.ok(html.includes(behaviorWarningLineOne), "the first warning line renders");
  assert.ok(html.includes(behaviorWarningLineTwo), "the second warning line renders");
  assert.ok(
    html.includes('role="alert"'),
    "the warnings render with the alert role (warning severity)",
  );
  const warningsIndex = html.indexOf(behaviorWarningsHeading);
  const overviewIndex = html.indexOf("Tuscan Chicken");
  assert.ok(
    warningsIndex !== -1 && overviewIndex !== -1 && warningsIndex < overviewIndex,
    "the warnings block renders above the overview section",
  );
});

void test("behavior: owner overview renders no warnings when they are absent, null, or empty (#948)", async () => {
  const runtime = await loadBehaviorRuntime();
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  for (const extra of [
    {},
    { warnings: null },
    { warnings: { heading: behaviorWarningsHeading, lines: [] } },
  ]) {
    const html = await renderToHtml(
      React.createElement(runtime.RecipeDetailPage, behaviorOwnerProps(extra)),
    );
    assert.ok(
      !html.includes(behaviorWarningsHeading) &&
        !html.includes(behaviorWarningLineOne) &&
        !html.includes(behaviorWarningLineTwo),
      `no warnings block renders for ${JSON.stringify(extra)}`,
    );
  }
});

void test("behavior: guest overview renders no attribution when it is absent or null (#945)", async () => {
  const runtime = await loadBehaviorRuntime();
  const React = runtime.React as { createElement: (...args: unknown[]) => unknown };
  const renderToHtml = runtime.renderToHtml as (element: unknown) => Promise<string>;
  assertNoAttribution(
    await renderToHtml(React.createElement(runtime.RecipeDetailPage, behaviorGuestProps())),
    "guest form (absent)",
  );
  assertNoAttribution(
    await renderToHtml(
      React.createElement(
        runtime.RecipeDetailPage,
        behaviorGuestProps({
          attribution: null,
        }),
      ),
    ),
    "guest form (null)",
  );
});
