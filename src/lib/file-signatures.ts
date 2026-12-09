/** Pure byte-signature detection, safe to unit test outside Next.js. */
export function sniffFileType(bytes: Uint8Array): string | null {
  if (bytes.length < 16) return null;
  const hex = Array.from(bytes.slice(0, 16), (b) => b.toString(16).padStart(2, "0")).join("");
  if (hex.startsWith("89504e470d0a1a0a")) return "image/png";
  if (hex.startsWith("ffd8ff")) return "image/jpeg";
  if (hex.startsWith("25504446")) return "application/pdf";
  if (hex.startsWith("504b0304") || hex.startsWith("504b0506") || hex.startsWith("504b0708")) return "application/zip";
  if (hex.startsWith("52494646") && hex.slice(16, 24) === "57454250") return "image/webp";
  if (hex.slice(8, 16) === "66747970") return "video/mp4";
  if (hex.slice(8, 16) === "6674796d" || hex.slice(4, 12) === "667479706d71") return "video/quicktime";
  if (hex.startsWith("1a45dfa3")) return "video/webm";
  return null;
}

