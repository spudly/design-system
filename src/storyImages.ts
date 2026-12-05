/**
 * Story image fixtures, web half (#1047) — the platform-split
 * counterpart of ./storyImages.native.ts.
 *
 * Vite resolves each `.jpg` import to the committed file's local
 * URL string, so the exports keep the string shape the consuming
 * stories pass into page/view props, with no network involved.
 * The determinism rule behind the fixtures lives in
 * ./storyFixtures.ts.
 */
import storyImagePanoramaFile from "./assets/storyImages/storyImagePanorama.jpg";
import storyImagePortraitFile from "./assets/storyImages/storyImagePortrait.jpg";
import storyImageRecipeHeroFile from "./assets/storyImages/storyImageRecipeHero.jpg";
import storyImageSquareFile from "./assets/storyImages/storyImageSquare.jpg";
import storyImageWideFile from "./assets/storyImages/storyImageWide.jpg";

/** 800x400 placeholder for the wide image shapes (hero, banner). */
export const storyImageWide = storyImageWideFile;

/** 160x160 placeholder for the square image shapes (row, avatar). */
export const storyImageSquare = storyImageSquareFile;

/** 400x800 placeholder for the portrait image shape (#721): its
 * 0.5 natural ratio is taller than Thumbnail's hero clamp, so a
 * story rendering it proves the frame clamps to 0.75. */
export const storyImagePortrait = storyImagePortraitFile;

/** 1600x400 placeholder for the extreme-wide image shape (#721):
 * its 4.0 natural ratio is wider than Thumbnail's hero clamp, so
 * a story rendering it proves the frame clamps to 2.25. */
export const storyImagePanorama = storyImagePanoramaFile;

/** 860x472 turkey hero photo for RecipeDetailPage (#721 fidelity
 * round): cropped from the visual direction image itself,
 * replacing the generated gradient placeholder as the page's
 * hero fixture. */
export const storyImageRecipeHero = storyImageRecipeHeroFile;
