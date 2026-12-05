/**
 * Generate the Eciperay brand asset set (#861) from the DS-owned mark.
 *
 * The artwork source of truth is src/icons/BrandMark.tsx (the Eciperay
 * "Ecipe-ray" paths + Warm Harvest colors approved in PR #887). This
 * script parses those constants out of the component so the exported
 * assets can never drift from the rendered mark, then writes the set
 * under assets/brand/eciperay/ (mark + favicon SVGs, favicon ICO/PNGs,
 * apple-touch/PWA icons, app icon, and wordmark lockups).
 *
 * Unlike the Memorize mark, the Ecipe-ray composition carries its own
 * warm-paper field, so the mark SVG includes it and the PWA icons are
 * the full composition, not a transparent glyph. Wordmark: "Eciperay"
 * in Raleway SemiBold, ink #292019 on transparency.
 *
 * Run with: npx tsx tools/brand-assets/generate-eciperay-assets.ts
 * Requires the Raleway font installed for the lockup PNG renders.
 */
import {
  brandMarkSource,
  constList,
  constStr,
  ensureOutDir,
  rasterizeSet,
  svgDoc,
  writeSvg,
} from "./shared.ts";

const source = await brandMarkSource();
const paper = constStr(source, "ECIPERAY_MARK_PAPER");
const sun = constStr(source, "ECIPERAY_MARK_SUN");
const card = constStr(source, "ECIPERAY_MARK_CARD");
const rays = constStr(source, "ECIPERAY_RAYS_PATH");
const cardE = constStr(source, "ECIPERAY_CARD_E_PATH");
const holeCys = constList(source, "ECIPERAY_CARD_HOLE_CYS");
const ink = "#292019";

function markGroup(transform = ""): string {
  const holes = holeCys
    .map((cy) => `  <circle cx="55.6" cy="${cy}" r="5.4" fill="${paper}"/>`)
    .join("\n");
  const t = transform ? ` transform="${transform}"` : "";
  return [
    `<g${t}>`,
    `  <rect x="20" y="20" width="216" height="216" rx="48" fill="${paper}"/>`,
    `  <path d="${rays}" fill="${sun}"/>`,
    `  <circle cx="128.1" cy="114.8" r="50.6" fill="${sun}"/>`,
    `  <rect x="40.1" y="110.2" width="175.9" height="109.8" rx="11.2" fill="${card}"/>`,
    holes,
    `  <path d="${cardE}" fill="${paper}"/>`,
    "</g>",
  ].join("\n");
}

const out = await ensureOutDir("eciperay");
const markSvg = svgDoc("0 0 256 256", markGroup());
await writeSvg(out, "eciperay-mark.svg", markSvg);
await writeSvg(out, "favicon.svg", markSvg);

const appInner = `  <rect x="0" y="0" width="256" height="256" fill="${paper}"/>
${markGroup("translate(30.72 30.72) scale(0.76)")}`;
await writeSvg(out, "app-icon.svg", svgDoc("0 0 256 256", appInner));

const horiz = `${markGroup()}
  <text x="284" y="168" font-family="Raleway, sans-serif" font-weight="600" font-size="92" fill="${ink}">Eciperay</text>`;
await writeSvg(out, "lockup-horizontal.svg", svgDoc("0 0 760 256", horiz));
const stacked = `${markGroup("translate(128 0)")}
  <text x="256" y="348" text-anchor="middle" font-family="Raleway, sans-serif" font-weight="600" font-size="72" fill="${ink}">Eciperay</text>`;
await writeSvg(out, "lockup-stacked.svg", svgDoc("0 0 512 384", stacked));

await rasterizeSet(out, "eciperay-mark.svg", "app-icon.svg");
console.log(`wrote asset set to ${out}`);
