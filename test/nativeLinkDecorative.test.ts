/**
 * Contract test for the LinkOverlay family's decorative-text
 * hiding (PR #295, CodeRabbit round on ad8d06a).
 *
 * The native link renderings mark the frame's visible texts
 * decorative so the overlay's composed label is the surface's one
 * accessibility stop. On Android, `accessible={false}` alone does
 * not do that: React Native's Text view managers implement the
 * `accessible` setter as `isFocusable` only, leaving
 * `importantForAccessibility` at AUTO, so the text still enters
 * the accessibility tree and TalkBack reaches it as its own stop.
 * The Android descendant-hiding value is what removes it. This
 * test pins the pair: every decorative `accessible` conditional in
 * the family's render-content functions is accompanied by the
 * matching `importantForAccessibility` conditional.
 *
 * It also pins the native overlay label of MealsHubPage's meal
 * rows composing the row's subtitle (the family's standing rule
 * — RecipesPage and MealDetailPage already composed title +
 * subtitle): with the visible texts hidden, a title-only label
 * would drop the recipe count and nutrition summary from the
 * announcement. The web anchor keeps its title-only label
 * (pre-existing behavior). Since the #119 meals & planning
 * tranche the meal rows render through the generic
 * TextActionCardRow, and MealDetailPage's member rows through
 * ListItem, so both pins now live on the components.
 *
 * Source scan, not a render test: the failures it guards happen
 * on Android accessibility services, which no JS renderer in this
 * repo exercises, and the invariant is a per-literal property of
 * the source. Comments are stripped before scanning so the
 * explanatory comments on the fix cannot satisfy the patterns.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

function codeOf(rel: string) {
  const source = readFileSync(join(here, "..", rel), "utf8");
  return source.replaceAll(/\/\*[\s\S]*?\*\//g, "").replaceAll(/(^|[^:])\/\/.*$/gm, "$1");
}

function count(code: string, literal: string) {
  return code.split(literal).length - 1;
}

// The family's render-content functions flag their decorative
// variant `decorative` (MediaRow's is named `native`, inherited
// from RecipesPage), and the third element is the file's
// decorative-text count. Two of the surfaces live in the
// generic row components since the #119 extractions: the plan
// rows in CardRow and the entry rows in ListItem. The meals &
// planning tranche added a third generic surface: MealsHubPage's
// meal rows in TextActionCardRow (MealDetailPage's member rows
// are ListItem's surface, already counted above). The recipe
// list's rows are RecipesPage's page-local MediaRow
// composition (Stephen's tranche rule, 2026-10-29), so its
// surface was recipeRow.tsx, the shared row module (#657); since
// the #119 tranche-4 extraction it is the internal MediaRow widget
// recipeRow composes. Since #587 phase 2 the two
// card rows (CardRow, TextActionCardRow) render their texts
// through the shared RowTextContent block, so their two
// decorative texts are counted once, on that block's file.
const FAMILY: [string, string, number][] = [
  ["src/widgets/content/OptionCard.tsx", "decorative", 3],
  ["src/widgets/data/RowTextContent.tsx", "decorative", 2],
  // ListItem's subtitle renders through RowTextContent's shared
  // subtitle line since #587 phase 3, so only its title line
  // counts here; the subtitle is counted on RowTextContent.
  ["src/widgets/data/ListItem.tsx", "decorative", 1],
  // MediaRow's texts render through MediaRowTextContent since
  // the #948 file-length split, so its three decorative texts
  // are counted on that block's file.
  ["src/widgets/data/MediaRowTextContent.tsx", "native", 3],
];

for (const [rel, flag, expectedCount] of FAMILY) {
  void test(`${rel}: every decorative text is hidden from Android accessibility too`, () => {
    const code = codeOf(rel);
    const accessibleCount = count(code, `accessible={${flag} ? false : undefined}`);
    const hiddenCount = count(
      code,
      `importantForAccessibility={${flag} ? "no-hide-descendants" : undefined}`,
    );
    // The exact count is pinned, not just the pairing: a text
    // that lost BOTH props would leave the pairing counts equal
    // (CodeRabbit round on 0dcf5b1), so the family's size is part
    // of the contract — a new decorative text updates it
    // consciously.
    assert.equal(
      accessibleCount,
      expectedCount,
      `${rel} must mark exactly its ${expectedCount} native-rendering texts decorative`,
    );
    assert.equal(
      hiddenCount,
      accessibleCount,
      `${rel}: each decorative accessible={false} needs the matching importantForAccessibility="no-hide-descendants" — accessible={false} alone leaves the text in Android's accessibility tree`,
    );
  });
}

void test("TextActionCardRow's native overlay label composes the subtitle; the web anchor keeps its title-only label", () => {
  const code = codeOf("src/widgets/content/TextActionCardRow.tsx");
  // The matched source literal itself contains template
  // placeholders; interpolate the "$" signs so this file's lint
  // (no placeholder-looking text in plain strings) stays quiet.
  const dollar = "$";
  assert.equal(
    count(
      code,
      `accessibilityLabel={subtitle ? \`${dollar}{title}, ${dollar}{subtitle}\` : title}`,
    ),
    1,
    "the native LinkOverlay's label must carry the subtitle — the visible texts are hidden, so a title-only label drops the recipe count and nutrition summary",
  );
  assert.equal(
    count(code, "accessibilityLabel: title"),
    1,
    "the web anchor's title-only label is pre-existing behavior and stays unchanged",
  );
});
