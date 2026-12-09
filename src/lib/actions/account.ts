"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAuthContext, logAudit } from "@/lib/auth";
import { profileSchema, fieldErrors } from "@/lib/validation";
import type { FormState } from "@/lib/actions/auth";

export async function updateProfileAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  const auth = await getAuthContext();
  if (!auth) return { ok: false, message: "Please log in to continue." };

  const parsed = profileSchema.safeParse({
    fullName: formData.get("fullName"),
    country: formData.get("country"),
    locale: formData.get("locale"),
  });
  if (!parsed.success) {
    return { ok: false, message: "Check the highlighted fields.", errors: fieldErrors(parsed.error) };
  }

  const admin = createSupabaseAdminClient();
  const { error } = await admin
    .from("profiles")
    .update({ full_name: parsed.data.fullName, country: parsed.data.country, locale: parsed.data.locale })
    .eq("id", auth.user.id);
  if (error) return { ok: false, message: "The profile could not be saved. Please try again." };

  await logAudit({ actorId: auth.user.id, actorEmail: auth.user.email, action: "account.profile_update", entity: "profile", entityId: auth.user.id });
  revalidatePath("/account/settings");
  revalidatePath("/account");
  return { ok: true, message: "Profile updated." };
}

export async function markAllNotificationsReadAction() {
  const auth = await getAuthContext();
  if (!auth) return { ok: false };
  const admin = createSupabaseAdminClient();
  await admin.from("notifications").update({ read: true }).eq("user_id", auth.user.id).eq("read", false);
  revalidatePath("/account/notifications");
  revalidatePath("/account");
  return { ok: true };
}

export async function markNotificationReadAction(id: string) {
  const auth = await getAuthContext();
  if (!auth) return { ok: false };
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { ok: false };
  const admin = createSupabaseAdminClient();
  await admin.from("notifications").update({ read: true }).eq("id", id).eq("user_id", auth.user.id);
  revalidatePath("/account/notifications");
  return { ok: true };
}
