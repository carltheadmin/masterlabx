/**
 * Derives presentation assets from the official logo without redrawing it.
 *
 * The owner-supplied artwork (public/brand/masterlabx-official-logo.png) is
 * never recoloured, retouched or redrawn: every output below is the original
 * pixels, either cropped to the transparent margin or scaled down. Icons place
 * the wordmark on the brand ink tile because the white "Master" half of the
 * lockup would disappear on a light browser tab; the logo itself is untouched.
 *
 * Run with: npm run assets
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const brandDir = path.join(root, "public/brand");
const appDir = path.join(root, "src/app");
const original = path.join(brandDir, "masterlabx-official-logo.png");

/** Artwork bounds inside the 900px square canvas, measured from the alpha channel. */
const ART = { left: 68, top: 365, width: 774, height: 166 };

const INK = "#0b0912";

/** Brand ink tile with a soft violet bloom, matching the site hero glow. */
function iconTile(size: number) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
  <defs>
    <radialGradient id="bloom" cx="50%" cy="52%" r="58%">
      <stop offset="0%" stop-color="#8c34fa" stop-opacity="0.42"/>
      <stop offset="65%" stop-color="#7a2bf0" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#7a2bf0" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${size}" height="${size}" fill="${INK}"/>
  <rect width="${size}" height="${size}" fill="url(#bloom)"/>
</svg>`);
}

async function main() {
  await mkdir(brandDir, { recursive: true });

  const meta = await sharp(original).metadata();
  if (!meta.width || meta.width !== 900) {
    throw new Error(
      `Expected the official logo to be the 900x900 canvas this script was measured for, got ${meta.width}x${meta.height}. Re-measure ART and iconTile() before running.`,
    );
  }

  const wordmark = await sharp(original).extract(ART).png().toBuffer();

  // Square icons: the wordmark, untouched, centred on the brand ink tile.
  const size = 512;
  const iconMark = await sharp(wordmark)
    .resize({ width: Math.round(size * 0.92) })
    .png()
    .toBuffer();
  const icon = await sharp(iconTile(size))
    .composite([{ input: iconMark, gravity: "center" }])
    .png()
    .toBuffer();

  await sharp(icon).png({ compressionLevel: 9 }).toFile(path.join(appDir, "icon.png"));
  await sharp(icon).resize(180, 180).png({ compressionLevel: 9 }).toFile(path.join(appDir, "apple-icon.png"));
  await sharp(icon).resize(64, 64).png({ compressionLevel: 9 }).toFile(path.join(root, "public/favicon.png"));

  // Open Graph card: ink canvas, brand glow, the untouched wordmark.
  const width = 1200;
  const height = 630;
  const ogWordmark = await sharp(wordmark).resize({ width: 560 }).png().toBuffer();
  const ogMark = await sharp(ogWordmark).metadata();
  const ogUri = `data:image/png;base64,${ogWordmark.toString("base64")}`;

  const lines: string[] = [];
  for (let x = 0; x <= width; x += 80) lines.push(`<line x1="${x}" y1="0" x2="${x}" y2="${height}"/>`);
  for (let y = 0; y <= height; y += 80) lines.push(`<line x1="0" y1="${y}" x2="${width}" y2="${y}"/>`);

  const og = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <defs>
    <radialGradient id="g1" cx="50%" cy="42%" r="55%">
      <stop offset="0%" stop-color="#8c34fa" stop-opacity="0.42"/>
      <stop offset="55%" stop-color="#7a2bf0" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#060509" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="g2" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#9b5cff" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#9b5cff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="60%" stop-color="#060509" stop-opacity="0"/>
      <stop offset="100%" stop-color="#060509" stop-opacity="0.9"/>
    </linearGradient>
    <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">${lines.join("")}</pattern>
  </defs>
  <rect width="${width}" height="${height}" fill="#060509"/>
  <rect width="${width}" height="${height}" fill="url(#grid)" stroke="#ffffff" stroke-opacity="0.035" stroke-width="1"/>
  <ellipse cx="600" cy="270" rx="620" ry="330" fill="url(#g1)"/>
  <ellipse cx="600" cy="286" rx="300" ry="150" fill="url(#g2)"/>
  <rect y="380" width="${width}" height="250" fill="url(#fade)"/>
  <image href="${ogUri}" x="${600 - 280}" y="${286 - Math.round((ogMark.height ?? 0) / 2)}" width="560" height="${ogMark.height}"/>
  <rect x="0" y="626" width="${width}" height="4" fill="url(#g2)"/>
</svg>`;

  await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile(path.join(appDir, "opengraph-image.png"));

  console.log("brand assets ready: icon.png, apple-icon.png, opengraph-image.png, favicon.png");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
