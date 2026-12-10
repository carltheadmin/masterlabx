import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

/**
 * Reports the visibility/limits of the storage buckets the storefront depends
 * on, so a misconfigured bucket shows up in the admin instead of as a silent
 * "upload failed" for the customer. Objects are never modified.
 */
const EXPECTED = [
  { id: "banners", public: true, limitMb: 50, note: "Product banners and public sample videos" },
  { id: "product-files", public: false, limitMb: 50, note: "Delivered paid files (private)" },
  { id: "receipts", public: false, limitMb: 10, note: "Customer payment receipts (private)" },
];

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return NextResponse.json({ error: "Admin access is required." }, { status: 403 });

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.storage.getBucket("banners");
  const checks = [{ id: "banners", ok: Boolean(data) && data?.public === true, error: error?.message ?? null }];

  for (const id of ["product-files", "receipts"]) {
    const bucket = await admin.storage.getBucket(id);
    checks.push({ id, ok: Boolean(bucket.data) && bucket.data?.public === false, error: bucket.error?.message ?? null });
  }

  return NextResponse.json({ expected: EXPECTED, checks });
}
