import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseAdminClient, supabaseAdminConfigured } from "@/lib/supabase/admin";
import { publicStorageUrl } from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Same-origin playback endpoint for a product's sample video.
 *
 * The file itself lives in the public `banners` bucket, so this route is a thin
 * proxy that keeps the page working even when the browser is strict about
 * cross-origin media: it forwards `Range` requests untouched and passes the
 * `206 Partial Content` response straight back, which is what lets the native
 * player seek and scrub. It also hides the raw storage hostname from the page.
 */
export async function GET(request: NextRequest, context: { params: Promise<{ productId: string }> }) {
  const { productId } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(productId)) {
    return NextResponse.json({ error: "Unknown video." }, { status: 404 });
  }

  if (!supabaseAdminConfigured()) {
    return NextResponse.json({ error: "This product has no sample video." }, { status: 404 });
  }

  const admin = createSupabaseAdminClient();
  const { data: product } = await admin
    .from("products")
    .select("sample_video_path")
    .eq("id", productId)
    .maybeSingle();

  const path = (product?.sample_video_path as string | null) ?? null;
  if (!path) return NextResponse.json({ error: "This product has no sample video." }, { status: 404 });

  const upstreamUrl = publicStorageUrl("banners", path);
  const range = request.headers.get("range");
  const headers: Record<string, string> = { "cache-control": "public, max-age=3600" };
  if (range) headers.range = range;

  let upstream: Response;
  try {
    upstream = await fetch(upstreamUrl, { headers: range ? { range } : {}, cache: "no-store" });
  } catch {
    // If the sandbox/proxy cannot reach storage, fall back to redirecting the
    // browser at the public object URL rather than showing a dead player.
    return NextResponse.redirect(upstreamUrl, { status: 307 });
  }

  if (!upstream.ok && upstream.status !== 206) {
    return NextResponse.redirect(upstreamUrl, { status: 307 });
  }

  const passthrough: Record<string, string> = {
    "content-type": upstream.headers.get("content-type") ?? "video/mp4",
    "accept-ranges": upstream.headers.get("accept-ranges") ?? "bytes",
    "cache-control": upstream.headers.get("cache-control") ?? "public, max-age=3600",
  };
  for (const header of ["content-range", "content-length", "etag", "last-modified"]) {
    const value = upstream.headers.get(header);
    if (value) passthrough[header] = value;
  }

  return new NextResponse(upstream.body, { status: upstream.status, headers: passthrough });
}
