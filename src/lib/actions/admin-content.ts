"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, logAudit } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { defaultFaqs } from "@/content/defaults";

/** Seeds the complete starter FAQ only when the table is still empty. */
export async function importStarterFaqsAction() {
  const auth = await requireAdmin();
  if (!auth.ok) redirect("/admin");
  const admin = createSupabaseAdminClient();
  const { count } = await admin.from("faqs").select("id", { count: "exact", head: true });
  if ((count ?? 0) > 0) redirect("/admin/faqs?exists=1");

  const { error } = await admin.from("faqs").insert(defaultFaqs);
  if (error) redirect("/admin/faqs?error=1");

  await logAudit({
    actorId: auth.context.user.id,
    actorEmail: auth.context.user.email,
    action: "faq.starter_imported",
    entity: "faq",
    detail: { count: defaultFaqs.length },
  });
  revalidatePath("/faq");
  revalidatePath("/");
  revalidatePath("/admin/faqs");
  redirect("/admin/faqs?imported=1");
}
