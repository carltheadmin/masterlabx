import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { sniffFileType } from "@/lib/file-signatures";

export type UploadPurpose = "banner" | "product-skill" | "product-masterprompt" | "product-video" | "sample-video";
export type UploadSession = {
  id: string;
  user_id: string;
  purpose: UploadPurpose;
  bucket: string;
  path: string;
  original_name: string;
  mime_type: string;
  size_bytes: number;
  consumed: boolean;
  created_at: string;
};

export const MAX_UPLOAD_BYTES: Record<UploadPurpose, number> = {
  banner: 5 * 1024 * 1024,
  "sample-video": 50 * 1024 * 1024,
  "product-skill": 50 * 1024 * 1024,
  "product-masterprompt": 50 * 1024 * 1024,
  "product-video": 50 * 1024 * 1024,
};

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/avif"];
const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];
const DOC_TYPES = [
  "application/pdf",
  "application/zip",
  "application/x-zip-compressed",
  "text/plain",
  "text/markdown",
  "application/octet-stream",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export function allowedTypes(purpose: UploadPurpose): string[] {
  if (purpose === "banner") return IMAGE_TYPES;
  if (purpose === "sample-video") return VIDEO_TYPES;
  return [...DOC_TYPES, ...VIDEO_TYPES, ...IMAGE_TYPES];
}

export function bucketFor(purpose: UploadPurpose): string {
  return purpose === "banner" ? "banners" : "product-files";
}

function extensionFor(name: string, mime: string): string {
  const fromName = name.includes(".") ? name.split(".").pop()!.toLowerCase().replace(/[^a-z0-9]/g, "") : "";
  if (fromName && fromName.length <= 5) return fromName;
  const map: Record<string, string> = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
    "image/avif": "avif",
    "application/pdf": "pdf",
    "video/mp4": "mp4",
    "video/webm": "webm",
    "video/quicktime": "mov",
  };
  return map[mime] ?? "bin";
}

/** Returns a stored path derived from trusted values only. */
export function buildUploadPath(purpose: UploadPurpose, originalName: string, mime: string, productId?: string) {
  const folder = productId ?? "unassigned";
  const ext = extensionFor(originalName, mime);
  return `${purpose}/${folder}/${randomUUID()}.${ext}`;
}

/**
 * Verifies the real file signature from the first bytes instead of trusting
 * the browser-supplied MIME type.
 */
export { sniffFileType };

export async function createUploadSession(input: {
  userId: string;
  purpose: UploadPurpose;
  bucket: string;
  path: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
}) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("upload_sessions")
    .insert({
      user_id: input.userId,
      purpose: input.purpose,
      bucket: input.bucket,
      path: input.path,
      original_name: input.originalName,
      mime_type: input.mimeType,
      size_bytes: input.sizeBytes,
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return data.id as string;
}

export function safeReceiptExtension(name: string, mime: string) {
  return extensionFor(name, mime);
}

export function fileNameHash(name: string) {
  return createHash("sha256").update(name).digest("hex").slice(0, 12);
}

export async function signedUrl(bucket: string, path: string, expiresIn = 600) {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.storage.from(bucket).createSignedUrl(path, expiresIn);
  if (error || !data) return null;
  return data.signedUrl;
}

export async function removeStorageObjects(bucket: string, paths: string[]) {
  const filtered = paths.filter(Boolean);
  if (!filtered.length) return;
  const admin = createSupabaseAdminClient();
  await admin.storage.from(bucket).remove(filtered);
}
