import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  allowedTypes,
  bucketFor,
  buildUploadPath,
  createUploadSession,
  MAX_UPLOAD_BYTES,
  sniffFileType,
  type UploadPurpose,
} from "@/lib/uploads";
import { publicEnv } from "@/lib/env";

export const runtime = "nodejs";
export const maxDuration = 60;

const PURPOSES: UploadPurpose[] = ["banner", "product-skill", "product-masterprompt", "product-video", "sample-video"];

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: "Admin access is required." }, { status: auth.reason === "unauthenticated" ? 401 : 403 });

  const purpose = (request.nextUrl.searchParams.get("purpose") ?? "") as UploadPurpose;
  const productId = request.nextUrl.searchParams.get("productId") ?? undefined;
  if (!PURPOSES.includes(purpose)) return NextResponse.json({ error: "Unknown upload purpose." }, { status: 400 });
  if (productId && !/^[0-9a-f-]{36}$/i.test(productId)) return NextResponse.json({ error: "Invalid product id." }, { status: 400 });

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "The upload could not be read." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return NextResponse.json({ error: "Choose a file to upload." }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES[purpose]) {
    return NextResponse.json({ error: `That file exceeds the ${Math.round(MAX_UPLOAD_BYTES[purpose] / 1024 / 1024)} MB limit.` }, { status: 400 });
  }

  const allowed = allowedTypes(purpose);
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const sniffed = sniffFileType(bytes) ?? file.type;
  if (!allowed.includes(sniffed) && !allowed.includes(file.type)) {
    return NextResponse.json({ error: "That file type is not supported for this field." }, { status: 400 });
  }
  if (sniffed === "image/jpeg" || sniffed === "image/png" || sniffed === "image/webp" || sniffed === "application/pdf" || sniffed === "application/zip" || sniffed.startsWith("video/")) {
    // known good signature
  } else if (purpose !== "product-skill" && purpose !== "product-masterprompt") {
    return NextResponse.json({ error: "The file contents do not match a supported format." }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  let buffer: Buffer = Buffer.from(await file.arrayBuffer());
  let contentType = sniffed;
  let path: string;
  let size = file.size;

  if (purpose === "banner") {
    try {
      const sharp = (await import("sharp")).default;
      const image = sharp(buffer, { failOn: "error" }).rotate();
      const meta = await image.metadata();
      if (!meta.width || !meta.height) throw new Error("No image dimensions");
      if (meta.width < 640 || meta.height < 360) {
        return NextResponse.json({ error: "Use a banner of at least 640×360 (recommended 1280×720)." }, { status: 400 });
      }
      buffer = await image.resize(1280, 720, { fit: "cover", position: "attention" }).webp({ quality: 82 }).toBuffer();
      contentType = "image/webp";
      size = buffer.byteLength;
      path = buildUploadPath("banner", "banner.webp", contentType, productId);
    } catch {
      return NextResponse.json({ error: "That image could not be processed. Use a JPG or PNG banner." }, { status: 400 });
    }
  } else {
    path = buildUploadPath(purpose, file.name, sniffed, productId);
  }

  const bucket = bucketFor(purpose);
  const isPublic = purpose === "banner" || purpose === "sample-video";
  const { error } = await admin.storage.from(bucket).upload(path, buffer, {
    contentType,
    upsert: false,
    cacheControl: isPublic ? "public, max-age=31536000, immutable" : "private, max-age=0",
  });
  if (error) {
    return NextResponse.json({ error: "The file could not be uploaded. Please try again." }, { status: 500 });
  }

  const uploadId = await createUploadSession({
    userId: auth.context.user.id,
    purpose,
    bucket,
    path,
    originalName: file.name.slice(0, 180),
    mimeType: contentType,
    sizeBytes: size,
  });

  const publicUrl = isPublic ? `${publicEnv.supabaseUrl}/storage/v1/object/public/${bucket}/${path}` : null;

  return NextResponse.json({
    ok: true,
    id: uploadId,
    path,
    bucket,
    size,
    contentType,
    publicUrl,
    originalName: file.name,
  });
}
