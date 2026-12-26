"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireAdmin, logAudit } from "@/lib/auth";
import { announcementSchema, fieldErrors } from "@/lib/validation";
import type { FormState } from "@/lib/actions/auth";

export async function sendStoreAnnouncementAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, message: "Admin access is required." };

  const parsed = announcementSchema.safeParse({
    requestKey: formData.get("requestKey"),
    title: formData.get("title"),
    message: formData.get("message"),
    category: formData.get("category") ?? "General",
  });
  if (!parsed.success) return { ok: false, message: "Check the announcement fields.", errors: fieldErrors(parsed.error) };

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.rpc("send_store_announcement", {
    p_actor_id: auth.context.user.id,
    p_idempotency_key: parsed.data.requestKey,
    p_title: parsed.data.title,
    p_message: parsed.data.message,
    p_category: parsed.data.category || "General",
  });
  if (error || !data?.id) {
    console.error("[announcements] send failed:", error?.message ?? "missing RPC result");
    return { ok: false, message: "The announcement was not sent. Confirm the marketplace announcement migration is applied, then try again." };
  }

  const result = data as { id: string; created: boolean };
  if (result.created) {
    await logAudit({
      actorId: auth.context.user.id,
      actorEmail: auth.context.user.email,
      action: "store.announcement_sent",
      entity: "store_announcement",
      entityId: result.id,
      detail: { category: parsed.data.category || "General" },
    });
  }
  revalidatePath("/admin/notifications");
  revalidatePath("/account/notifications");
  revalidatePath("/");
  return { ok: true, message: result.created ? "Announcement sent to the customer community." : "This announcement was already sent; no duplicate was created." };
}
