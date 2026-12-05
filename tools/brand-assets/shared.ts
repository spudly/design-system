import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const here = path.dirname(fileURLToPath(import.meta.url));

export const root = path.resolve(here, "../..");

export async function brandMarkSource(): Promise<string> {
  return readFile(path.join(root, "src/icons/BrandMark.tsx"), "utf8");
}

export function constStr(source: string, name: string): string {
  const match = new RegExp(String.raw`const ${name} =\s*\n?\s*"([^"]+)"`).exec(source);
  if (!match?.[1]) throw new Error(`constant ${name} not found in BrandMark.tsx`);
  return match[1];
}

export function constList(source: string, name: string): string[] {
  const match = new RegExp(String.raw`const ${name} = \[([^\]]+)\]`).exec(source);
  if (!match?.[1]) throw new Error(`${name} not found in BrandMark.tsx`);
  return match[1].split(",").map((item) => item.trim());
}

export function svgDoc(viewBox: string, inner: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">\n${inner}\n</svg>\n`;
}

export async function writeSvg(outDir: string, name: string, svg: string): Promise<string> {
  const file = path.join(outDir, name);
  await writeFile(file, svg);
  return file;
}

export async function png(
  svgPath: string,
  outPath: string,
  width: number,
  height?: number,
): Promise<void> {
  await sharp(svgPath)
    .resize(width, height ?? width)
    .png()
    .toFile(outPath);
}

// cairosvg maps any numeric font-weight >= 550 to cairo's BOLD (cairo has
// no SemiBold), so the shipped lockup PNGs render the wordmark bold even
// though the SVGs say 600. Rasterize lockups at 700 to keep the PNGs
// matching the shipped assets; the SVG files keep 600, as before.
async function lockupPng(
  svgPath: string,
  outPath: string,
  width: number,
  height: number,
): Promise<void> {
  const raw = await readFile(svgPath, "utf8");
  const svg = raw.replace('font-weight="600"', 'font-weight="700"');
  await sharp(Buffer.from(svg)).resize(width, height).png().toFile(outPath);
}

// ICO entries are PNG-compressed: Pillow wrote BMP/DIB entries at these
// sizes, but PNG entries are valid ICO (Vista+) and keep this writer a
// thin wrapper over the favicon PNGs already on disk.
export async function writeIco(
  outPath: string,
  entries: { size: number; file: string }[],
): Promise<void> {
  const images = await Promise.all(
    entries.map(async (entry) => ({ ...entry, data: await readFile(entry.file) })),
  );
  const headerSize = 6 + images.length * 16;
  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = headerSize;
  let index = 0;
  for (const image of images) {
    const at = 6 + index * 16;
    index += 1;
    header.writeUInt8(image.size >= 256 ? 0 : image.size, at);
    header.writeUInt8(image.size >= 256 ? 0 : image.size, at + 1);
    header.writeUInt8(0, at + 2);
    header.writeUInt8(0, at + 3);
    header.writeUInt16LE(1, at + 4);
    header.writeUInt16LE(32, at + 6);
    header.writeUInt32LE(image.data.length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += image.data.length;
  }
  await writeFile(outPath, Buffer.concat([header, ...images.map((image) => image.data)]));
}

export async function rasterizeSet(
  outDir: string,
  markSvg: string,
  appIconSvg: string,
): Promise<void> {
  const mark = path.join(outDir, markSvg);
  const appIcon = path.join(outDir, appIconSvg);
  const at = (name: string) => path.join(outDir, name);
  await png(mark, at("favicon-16.png"), 16);
  await png(mark, at("favicon-32.png"), 32);
  await png(mark, at("favicon-48.png"), 48);
  await png(mark, at("apple-touch-icon-180.png"), 180);
  await png(mark, at("icon-192.png"), 192);
  await png(mark, at("icon-512.png"), 512);
  await png(appIcon, at("app-icon-1024.png"), 1024);
  await lockupPng(at("lockup-horizontal.svg"), at("lockup-horizontal.png"), 1520, 512);
  await lockupPng(at("lockup-stacked.svg"), at("lockup-stacked.png"), 1024, 768);
  await writeIco(at("favicon.ico"), [
    { size: 16, file: at("favicon-16.png") },
    { size: 32, file: at("favicon-32.png") },
    { size: 48, file: at("favicon-48.png") },
  ]);
}

export async function ensureOutDir(brand: string): Promise<string> {
  const outDir = path.join(root, "assets/brand", brand);
  await mkdir(outDir, { recursive: true });
  return outDir;
}
