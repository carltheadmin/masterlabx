import { UnsubscribeForm } from "@/components/site/unsubscribe-form";
import { createSupabaseAdminClient, supabaseAdminConfigured } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Unsubscribe · FlowSkill", robots: { index: false, follow: false } };

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams;
  const validToken = /^[0-9a-f-]{36}$/i.test(token);
  let active = false;
  if (validToken && supabaseAdminConfigured()) {
    const admin = createSupabaseAdminClient();
    const { data } = await admin.from("product_update_subscribers").select("id").eq("unsubscribe_token", token).is("unsubscribed_at", null).maybeSingle();
    active = Boolean(data);
  }
  return (
    <section className="container-x py-16 sm:py-24">
      <div className="mx-auto max-w-xl rounded-2xl border border-line bg-panel p-6 sm:p-9">
        <p className="eyebrow mb-3">FlowSkill product updates</p>
        <h1 className="h2 text-paper">{active ? "Manage your subscription" : "You're all set"}</h1>
        <p className="lede mt-4">
          {active
            ? "Confirm below to stop receiving new-product emails from FlowSkill."
            : "This unsubscribe link has already been used or is no longer valid. You won't receive product updates from this link."}
        </p>
        {active && <UnsubscribeForm token={token} />}
      </div>
    </section>
  );
}
