import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { FaqManager } from "@/components/admin/entity-forms";
import type { Faq } from "@/lib/types";
import { importStarterFaqsAction } from "@/lib/actions/admin-content";
import { defaultFaqs } from "@/content/defaults";

export const metadata = { title: "FAQ Manager · Admin" };

export default async function AdminFaqsPage({ searchParams }: { searchParams: Promise<{ imported?: string; exists?: string; error?: string }> }) {
  const params = await searchParams;
  const admin = createSupabaseAdminClient();
  const { data } = await admin.from("faqs").select("*").order("sort_order", { ascending: true });
  const isEmpty = (data ?? []).length === 0;

  return (
    <div>
      <AdminPageHeader
        title="FAQ manager"
        description="Edit the homepage FAQ preview and the complete FAQ page. Filipino answers fall back to English when blank."
      />
      {params.imported === "1" && <p className="mb-3 rounded-lg border border-[rgba(52,211,153,0.3)] bg-[rgba(16,185,129,0.07)] px-3 py-2 text-[12px] text-emerald-200">Starter FAQs imported.</p>}
      {params.exists === "1" && <p className="mb-3 rounded-lg border border-[rgba(251,191,36,0.3)] bg-[rgba(245,158,11,0.07)] px-3 py-2 text-[12px] text-amber-200">FAQs already exist, so nothing was imported.</p>}
      {params.error === "1" && <p className="mb-3 rounded-lg border border-[rgba(248,113,113,0.3)] bg-[rgba(239,68,68,0.07)] px-3 py-2 text-[12px] text-red-200">The starter FAQs could not be imported.</p>}

      {isEmpty && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[rgba(139,92,246,0.35)] bg-[rgba(112,40,232,0.08)] px-4 py-3">
          <div>
            <p className="text-[12.5px] font-semibold text-white">The FAQ table is empty</p>
            <p className="mt-0.5 text-[11.5px] text-muted">
              Import the {defaultFaqs.length} starter questions from the brief, then edit them freely.
            </p>
          </div>
          <form action={importStarterFaqsAction}>
            <button type="submit" className="btn btn-primary btn-sm">Import starter FAQs</button>
          </form>
        </div>
      )}

      <FaqManager faqs={(data ?? []) as Faq[]} />
    </div>
  );
}
