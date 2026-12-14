/**
 * Prepare favicon/app icons and a social preview from the supplied KitHaus PNGs.
 * The original wordmark and standalone icon are copied into the result unchanged;
 * no logo pixels are redrawn, tinted, stretched, or replaced with generated art.
 * Run with: npm run assets
 */
import sharp from "sharp";
import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const brandDir = path.join(root, "public/brand");
const appDir = path.join(root, "src/app");
const wordmark = path.join(brandDir, "kithaus-wordmark.png");
const icon = path.join(brandDir, "kithaus-icon.png");

async function main() {
  await mkdir(brandDir, { recursive: true });
  const iconMeta = await sharp(icon).metadata();
  const wordmarkMeta = await sharp(wordmark).metadata();
  if (iconMeta.width !== iconMeta.height || wordmarkMeta.width !== wordmarkMeta.height) {
    throw new Error("Expected the supplied standalone icon and wordmark canvases to be square PNGs.");
  }

  // Keep the uploaded symbol as the source artwork, exporting right-sized PNGs
  // for browser, app, and touch icons to avoid shipping the 2048px original.
  await sharp(icon).resize(512, 512).png({ compressionLevel: 9 }).toFile(path.join(appDir, "icon.png"));
  await sharp(icon).resize(180, 180).png({ compressionLevel: 9 }).toFile(path.join(appDir, "apple-icon.png"));
  await sharp(icon).resize(64, 64).png({ compressionLevel: 9 }).toFile(path.join(root, "public/favicon.png"));

  // Social share preview uses the exact wordmark artwork on a warm neutral canvas.
  // Fit the original square canvas without cropping its content or changing its ratio.
  const width = 1200;
  const height = 630;
  const fitted = await sharp(wordmark).resize({ width: 560, height: 560, fit: "contain" }).png().toBuffer();
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#FFF9E8"/><image href="data:image/png;base64,${fitted.toString("base64")}" x="320" y="35" width="560" height="560"/></svg>`);
  await sharp(svg).png({ compressionLevel: 9 }).toFile(path.join(appDir, "opengraph-image.png"));
  console.log("KitHaus assets ready: standalone icon for favicon/mobile, wordmark social preview.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
