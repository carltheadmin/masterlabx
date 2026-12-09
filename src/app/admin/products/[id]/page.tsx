import { notFound } from "next/navigation";
import Link from "next/link";
import { ExternalLink, FileClock } from "lucide-react";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { ProductForm } from "@/components/admin/product-form";
import { normalizeProduct } from "@/lib/data";
import type { Category } from "@/lib/types";

export const metadata = { title: "Edit Product · Admin" };

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const admin = createSupabaseAdminClient();
  const [{ data: product }, { data: categories }, { data: versions }] = await Promise.all([
    admin.from("products").select("*").eq("id", id).maybeSingle(),
    admin.from("categories").select("*").order("sort_order", { ascending: true }),
    admin.from("product_versions").select("id,version,created_at,snapshot").eq("product_id", id).order("version", { ascending: false }).limit(5),
  ]);

  if (!product) notFound();
  const normalized = normalizeProduct(product as Record<string, unknown>);

  return (
    <div>
      <ProductForm
        mode="edit"
        product={normalized}
        categories={(categories ?? []) as Category[]}
        saved={query.saved === "1"}
        error={query.error}
      />

      {(versions ?? []).length > 0 && (
        <section className="mt-6 card p-5">
          <h2 className="flex items-center gap-2 text-[13.5px] text-white">
            <FileClock size={14} className="text-purple-bright" /> Version history
          </h2>
          <p className="mt-0.5 text-[11.5px] text-faint">Every save keeps a snapshot. File replacements are also stored as new objects, so previous deliveries can be traced.</p>
          <ol className="mt-3 divide-y divide-line/70">
            {(versions ?? []).map((version) => (
              <li key={version.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-[12px]">
                <span className="text-muted">v{version.version} · {new Date(version.created_at).toLocaleString()}</span>
                <span className="badge badge-neutral">{(version.snapshot as { status?: string })?.status ?? "—"}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/admin/products" className="btn btn-ghost btn-sm">
          All products
        </Link>
        {normalized.status === "published" && (
          <Link href={`/product/${normalized.slug}`} target="_blank" className="btn btn-ghost btn-sm">
            <ExternalLink size={12} /> Open live page
          </Link>
        )}
      </div>
    </div>
  );
}
