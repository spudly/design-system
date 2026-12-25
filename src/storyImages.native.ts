/**
 * Story image fixtures, native half (#1047) — the Metro
 * counterpart of ./storyImages.ts.
 *
 * Metro resolves a `.jpg` import to an asset handle, not the
 * string the consuming stories pass into page/view props, so
 * each handle is resolved to its URI here and the exports keep
 * the web half's string shape. Metro selects this file ahead of
 * ./storyImages.ts on native platforms (the platform-extension
 * order in apps/storybook-native/metro.config.js and the `.js` rewrite
 * in apps/storybook-native/metroResolver.js); web and Node resolvers
 * never select `.native` files.
 */
import { Image } from "react-native";
import type { ImageRequireSource } from "react-native";

import storyImagePanoramaFile from "./assets/storyImages/storyImagePanorama.jpg";
import storyImagePortraitFile from "./assets/storyImages/storyImagePortrait.jpg";
import storyImageRecipeHeroFile from "./assets/storyImages/storyImageRecipeHero.jpg";
import storyImageSquareFile from "./assets/storyImages/storyImageSquare.jpg";
import storyImageWideFile from "./assets/storyImages/storyImageWide.jpg";

// The `.jpg` declaration in ./imageAssets.d.ts types the import as
// the web URL string; under Metro the same import is the numeric
// asset handle resolveAssetSource expects.
const toUri = (file: string): string =>
  Image.resolveAssetSource(file as unknown as ImageRequireSource)?.uri ?? "";

export const storyImageWide = toUri(storyImageWideFile);
export const storyImageSquare = toUri(storyImageSquareFile);
export const storyImagePortrait = toUri(storyImagePortraitFile);
export const storyImagePanorama = toUri(storyImagePanoramaFile);
export const storyImageRecipeHero = toUri(storyImageRecipeHeroFile);
