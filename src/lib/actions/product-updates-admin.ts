"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { processProductNotificationQueue } from "@/lib/product-notifications";

export async function removeProductUpdateSubscriberAction(formData: FormData) {
  const auth = await requireAdmin();
  if (!auth.ok) return;
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("product_update_subscribers").delete().eq("id", id);
  if (error) console.error("[product-updates] Subscriber removal failed:", error.message);
  revalidatePath("/admin/product-updates");
}

export async function retryProductNotificationCampaignAction(formData: FormData) {
  const auth = await requireAdmin();
  if (!auth.ok) return;
  const campaignId = String(formData.get("campaignId") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(campaignId)) return;
  const admin = createSupabaseAdminClient();
  const { error } = await admin
    .from("product_notification_deliveries")
    .update({ status: "failed", updated_at: new Date().toISOString() })
    .eq("campaign_id", campaignId)
    .eq("status", "failed");
  if (error) {
    console.error("[product-updates] Could not prepare failed deliveries for retry:", error.message);
    return;
  }
  try {
    await processProductNotificationQueue(25, campaignId);
  } catch (error) {
    console.error("[product-updates] Retry processor failed:", error instanceof Error ? error.message : error);
  }
  revalidatePath("/admin/product-updates");
}
