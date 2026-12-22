"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { clientFingerprint, consumeRateLimit } from "@/lib/auth";
import type { FormState } from "@/lib/actions/auth";

const subscriptionSchema = z.object({
  email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()),
  consent: z.literal("yes", { error: "Please confirm consent to receive product updates." }),
});

export async function subscribeToProductUpdatesAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  const parsed = subscriptionSchema.safeParse({ email: formData.get("email"), consent: formData.get("consent") });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Enter a valid email and confirm consent." };
  try {
    const identity = await clientFingerprint("product-updates-subscribe");
    if (!(await consumeRateLimit("product-updates-subscribe", 5, 3600, identity))) {
      return { ok: false, message: "Too many attempts. Please try again later." };
    }
    const admin = createSupabaseAdminClient();
    const email = parsed.data.email;
    const { data: existing } = await admin
      .from("product_update_subscribers")
      .select("id,unsubscribed_at")
      .eq("email_normalized", email)
      .maybeSingle();
    if (existing) {
      await admin.from("product_update_subscribers").update({ consent_at: new Date().toISOString(), unsubscribed_at: null }).eq("id", existing.id);
    } else {
      const { error } = await admin.from("product_update_subscribers").insert({ email });
      // A concurrent submission for this email is still a successful subscription.
      if (error && !/duplicate|unique/i.test(error.message)) throw error;
    }
    return { ok: true, message: "You're subscribed to FlowSkill product updates. You can unsubscribe from any update email." };
  } catch (error) {
    console.error("[product-updates] Subscription save failed:", error instanceof Error ? error.message : error);
    return { ok: false, message: "We couldn't save your subscription right now. Please try again shortly." };
  }
}

export async function unsubscribeFromProductUpdatesAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  const token = String(formData.get("token") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(token)) return { ok: false, message: "This unsubscribe link is invalid." };
  try {
    const admin = createSupabaseAdminClient();
    const { error } = await admin
      .from("product_update_subscribers")
      .update({ unsubscribed_at: new Date().toISOString() })
      .eq("unsubscribe_token", token)
      .is("unsubscribed_at", null);
    if (error) throw error;
    revalidatePath("/unsubscribe");
    return { ok: true, message: "You have been unsubscribed from FlowSkill product updates." };
  } catch (error) {
    console.error("[product-updates] Unsubscribe failed:", error instanceof Error ? error.message : error);
    return { ok: false, message: "We couldn't complete that request. Please try again." };
  }
}
