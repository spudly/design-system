/**
 * Image fixtures for stories (issue #352; stored as files since #1047).
 *
 * Story screenshots must stay deterministic — no network, no clocks,
 * the rule src/pages/shared/fixtures.ts states for page fixtures —
 * so stories that render an actual image (Thumbnail's cover-crop
 * shapes, Avatar's image form, ImportReviewPage's hero banner) use
 * the committed files under src/assets/storyImages/, imported
 * through the platform split in ./storyImages.ts and
 * ./storyImages.native.ts. Local committed assets only, never
 * remote URLs: a network load state is the #352 flake.
 */
export {
  storyImagePanorama,
  storyImagePortrait,
  storyImageRecipeHero,
  storyImageSquare,
  storyImageWide,
} from "./storyImages.js";
