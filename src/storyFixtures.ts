/**
 * Image fixtures for stories (issue #352; stored as files since #1047).
 *
 * Story screenshots must stay deterministic — no network, no clocks,
 * the rule src/pages/shared/fixtures/ states for page fixtures —
 * so stories that render an actual image (Thumbnail's cover-crop
 * shapes, Avatar's image form, ImportReviewPage's hero banner) use
 * the committed files under src/assets/storyImages/, imported
 * through the platform split in ./storyImages.ts and
 * ./storyImages.native.ts. Local committed assets only, never
 * remote URLs: a network load state is the #352 flake.
 *
 * The landing exports are real photography for the
 * UnifiedLandingPage marketing showcases (#1002 rework, Stephen
 * 2026-12-04): the landing sections are photo-forward, so the
 * photographs are committed as files like the placeholders above.
 * Source: Unsplash (free license), cropped and recompressed for
 * fixture size:
 * - Tweak: photo-1466637574441-749b8f19452f
 * - Import: photo-1495521821757-a1efb6729352
 * - Meal planning: photo-1490645935967-10de6ba17061
 * - Cook mode: photo-1556910103-1c02745aae4d
 * - MCP: photo-1512058564366-18510be2db19
 * - Rail (chicken): photo-1504674900247-0877df9cc836
 * - Rail (pizza): photo-1565299624946-b28f40a0ae38
 */
export {
  storyImageLandingCookMode,
  storyImageLandingImport,
  storyImageLandingMealPlanning,
  storyImageLandingMcp,
  storyImageLandingRailChicken,
  storyImageLandingRailPizza,
  storyImageLandingTweak,
  storyImagePanorama,
  storyImagePortrait,
  storyImageRecipeHero,
  storyImageSquare,
  storyImageWide,
} from "./storyImages.js";
