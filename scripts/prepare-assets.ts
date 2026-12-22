/**
 * Prepare FlowSkill favicon/app icons and a social preview from the supplied PNGs.
 * The source wordmark and standalone icon remain untouched; icons are only resized
 * for their target surfaces. Run with: npm run assets
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const brandDir = path.join(root, "public/brand");
const appDir = path.join(root, "src/app");
const wordmark = path.join(brandDir, "flowskill-wordmark.png");
const icon = path.join(brandDir, "flowskill-icon-source.png");

async function main() {
  await mkdir(brandDir, { recursive: true });
  const iconMeta = await sharp(icon).metadata();
  const wordmarkMeta = await sharp(wordmark).metadata();
  if (iconMeta.width !== iconMeta.height || !wordmarkMeta.hasAlpha) {
    throw new Error("Expected a square standalone icon and a transparent FlowSkill wordmark PNG.");
  }

  // The supplied standalone FlowSkill emblem is the source for browser, app,
  // and touch icons; these are proportional exports only.
  await sharp(icon).resize(512, 512).png({ compressionLevel: 9 }).toFile(path.join(appDir, "icon.png"));
  await sharp(icon).resize(180, 180).png({ compressionLevel: 9 }).toFile(path.join(appDir, "apple-icon.png"));
  await sharp(icon).resize(64, 64).png({ compressionLevel: 9 }).toFile(path.join(root, "public/favicon.png"));

  // Keep the original transparent wordmark as the visible centerpiece; the
  // surrounding typography belongs to the social card, not the logo artwork.
  const width = 1200;
  const height = 630;
  const fitted = await sharp(wordmark).resize({ width: 1040, height: 341, fit: "contain" }).png().toBuffer();
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#0D0D0D"/><rect x="48" y="48" width="1104" height="534" rx="28" fill="#121212" stroke="#302C22"/><text x="88" y="150" fill="#E4C66E" font-family="Arial,sans-serif" font-size="17" font-weight="700" letter-spacing="4">WORKFLOW AUTOMATION PLATFORM</text><text x="88" y="220" fill="#F5F1E8" font-family="Arial,sans-serif" font-size="38" font-weight="700">Elevate your systems.</text><image href="data:image/png;base64,${fitted.toString("base64")}" x="80" y="245" width="1040" height="341" preserveAspectRatio="xMidYMid meet"/></svg>`);
  await sharp(svg).png({ compressionLevel: 9 }).toFile(path.join(appDir, "opengraph-image.png"));
  console.log("FlowSkill Obsidian Gold assets ready.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
