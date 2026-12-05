/**
 * Generate the Memorize brand asset set (#861) from the DS-owned mark.
 *
 * The artwork source of truth is src/icons/BrandMark.tsx (the Memorize
 * paths + Quiet Dawn colors approved in PR #869). This script parses
 * those constants out of the component so the exported assets can
 * never drift from the rendered mark, then writes the set under
 * assets/brand/memorize/ (mark + favicon SVGs, favicon ICO/PNGs,
 * apple-touch/PWA icons, app icon, and wordmark lockups).
 *
 * Wordmark: "Memorize" in Raleway SemiBold, ink #2b2620 on
 * transparency; lockup PNGs are transparent so hosts can place them.
 *
 * Run with: npx tsx tools/brand-assets/generate-memorize-assets.ts
 * Requires the Raleway font installed for the lockup PNG renders.
 */
import {
  brandMarkSource,
  constStr,
  ensureOutDir,
  rasterizeSet,
  svgDoc,
  writeSvg,
} from "./shared.ts";

const source = await brandMarkSource();
const book = constStr(source, "MEMORIZE_MARK_BOOK");
const accent = constStr(source, "MEMORIZE_MARK_ACCENT");
const paper = "#faf8f2";
const ink = "#2b2620";

// Render order matches BrandMark.tsx exactly.
const layers: [string, string][] = [
  ["MEMORIZE_RAYS_PATH", accent],
  ["MEMORIZE_FLAME_PATH", accent],
  ["MEMORIZE_BOOKMARK_PATH", accent],
  ["MEMORIZE_COVER_LEFT_PATH", book],
  ["MEMORIZE_COVER_RIGHT_PATH", book],
  ["MEMORIZE_SPINE_PATH", book],
  ["MEMORIZE_PAGES_PATH", book],
];

function markGroup(transform = ""): string {
  const paths = layers
    .map(([name, fill]) => `  <path d="${constStr(source, name)}" fill="${fill}"/>`)
    .join("\n");
  const t = transform ? ` transform="${transform}"` : "";
  return `<g${t}>\n${paths}\n</g>`;
}

const out = await ensureOutDir("memorize");
const markSvg = svgDoc("0 0 256 256", markGroup());
await writeSvg(out, "memorize-mark.svg", markSvg);
await writeSvg(out, "favicon.svg", markSvg);

const appInner = `  <rect x="0" y="0" width="256" height="256" fill="${paper}"/>
${markGroup("translate(30.72 30.72) scale(0.76)")}`;
await writeSvg(out, "app-icon.svg", svgDoc("0 0 256 256", appInner));

const horiz = `${markGroup()}
  <text x="284" y="168" font-family="Raleway, sans-serif" font-weight="600" font-size="92" fill="${ink}">Memorize</text>`;
await writeSvg(out, "lockup-horizontal.svg", svgDoc("0 0 760 256", horiz));
const stacked = `${markGroup("translate(128 0)")}
  <text x="256" y="348" text-anchor="middle" font-family="Raleway, sans-serif" font-weight="600" font-size="72" fill="${ink}">Memorize</text>`;
await writeSvg(out, "lockup-stacked.svg", svgDoc("0 0 512 384", stacked));

await rasterizeSet(out, "memorize-mark.svg", "app-icon.svg");
console.log(`wrote asset set to ${out}`);
