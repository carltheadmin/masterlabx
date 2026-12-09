import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { CategoryManager } from "@/components/admin/entity-forms";
import type { Category } from "@/lib/types";

export const metadata = { title: "Categories · Admin" };

export default async function AdminCategoriesPage({ searchParams }: { searchParams: Promise<{ deleted?: string; archived?: string }> }) {
  const params = await searchParams;
  const admin = createSupabaseAdminClient();
  const { data } = await admin.from("categories").select("*").order("sort_order", { ascending: true });

  return (
    <div>
      <AdminPageHeader
        title="Categories & niches"
        description="Niches power the store filters and the Trending Niches section. Changes apply immediately."
      />
      {params.deleted === "1" && <p className="mb-3 rounded-lg border border-[rgba(52,211,153,0.3)] bg-[rgba(16,185,129,0.07)] px-3 py-2 text-[12px] text-emerald-200">Category deleted.</p>}
      {params.archived === "1" && <p className="mb-3 rounded-lg border border-[rgba(251,191,36,0.3)] bg-[rgba(245,158,11,0.07)] px-3 py-2 text-[12px] text-amber-200">That category has products, so it was hidden instead of deleted.</p>}
      <CategoryManager categories={(data ?? []) as Category[]} />
    </div>
  );
}
