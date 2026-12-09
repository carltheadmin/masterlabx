/**
 * Derives presentation assets from the official logo without redrawing it.
 * Crops only the empty black margin, keeps the original proportions, and
 * writes a square favicon from the original "X" glyph plus underline.
 * Run with: npm run assets
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const original = path.join(root, "public/brand/masterlabx-logo.png");
const brandDir = path.join(root, "public/brand");
const appDir = path.join(root, "src/app");

async function main() {
  await mkdir(brandDir, { recursive: true });

  // Trim the empty margin around the wordmark, then pad evenly with the same black.
  const trimmed = await sharp(original)
    .extract({ left: 64, top: 478, width: 1140, height: 282 })
    .extend({ top: 24, bottom: 24, left: 24, right: 24, background: "#000000" })
    .png({ compressionLevel: 9 })
    .toFile(path.join(brandDir, "masterlabx-wordmark.png"));

  console.log(`wordmark ${trimmed.width}x${trimmed.height}`);

  // Square favicon built from the logo's own X glyph and underline.
  const square = sharp(original)
    .extract({ left: 1009, top: 492, width: 177, height: 258 })
    .extend({ top: 12, bottom: 12, left: 12, right: 12, background: "#000000" })
    .resize(460, 460, { fit: "contain", background: "#000000" })
    .extend({ top: 26, bottom: 26, left: 26, right: 26, background: "#000000" });

  await square.clone().png().toFile(path.join(appDir, "icon.png"));
  await square.clone().resize(180, 180).png().toFile(path.join(appDir, "apple-icon.png"));
  await square.clone().resize(32, 32).png().toFile(path.join(root, "public/favicon.png"));

  // Open Graph image: logo on the brand background, no added decoration.
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#050505" } })
    .composite([
      {
        input: await sharp(original)
          .extract({ left: 64, top: 478, width: 1140, height: 282 })
          .resize(880, 218)
          .toBuffer(),
        top: 206,
        left: 160,
      },
    ])
    .png()
    .toFile(path.join(root, "src/app/opengraph-image.png"));

  console.log("brand assets ready");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
