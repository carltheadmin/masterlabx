import Link from "next/link";
import { Archive, ArrowRight, Edit3, PackagePlus, Star } from "lucide-react";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { formatDate, formatMoney, bannerUrl } from "@/lib/format";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { ProductStatusControl } from "@/components/admin/product-row-actions";

export const metadata = { title: "Products · Admin" };

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ status?: string; deleted?: string }> }) {
  const params = await searchParams;
  const status = ["draft", "coming_soon", "published", "archived"].includes(params.status ?? "") ? params.status! : null;
  const admin = createSupabaseAdminClient();
  let query = admin
    .from("products")
    .select("id,slug,name,short_desc,status,expected_release_date,price_php,price_usd,is_free,is_featured,is_new,notify_product_updates,banner_path,created_at,published_at,categories(name_en)")
    .order("created_at", { ascending: false });
  if (status) query = query.eq("status", status);
  const { data: products } = await query;

  return (
    <div>
      <AdminPageHeader
        title="Products"
        description="Manage Claude Skill listings, set an optional release date, and publish when the Skill file is ready."
        action={
          <Link href="/admin/products/new" className="btn btn-primary btn-sm">
            <PackagePlus size={14} /> Add Product
          </Link>
        }
      />

      {params.deleted === "1" && (
        <p className="mb-3 rounded-lg border border-[rgba(52,211,153,0.3)] bg-[rgba(16,185,129,0.07)] px-3 py-2 text-[12px] text-emerald-300">
          Product deleted permanently.
        </p>
      )}

      <div className="mb-3 flex flex-wrap gap-1.5">
        {[{ label: "All", value: "" }, { label: "Published", value: "published" }, { label: "Coming Soon", value: "coming_soon" }, { label: "Drafts", value: "draft" }, { label: "Archived", value: "archived" }].map((tab) => (
          <Link
            key={tab.value}
            href={tab.value ? `/admin/products?status=${tab.value}` : "/admin/products"}
            className={`rounded-full border px-3 py-1.5 text-[11.5px] font-semibold ${
              (status ?? "") === tab.value ? "border-orange-bright bg-[rgba(184,148,62,0.16)] text-paper" : "border-line text-muted hover:text-paper"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {(products ?? []).length === 0 ? (
        <div className="surface px-6 py-16 text-center">
          <Archive size={22} className="mx-auto text-orange-bright" />
          <h2 className="mt-3 text-[16px] text-paper">{status ? `No ${status} products` : "No products yet"}</h2>
          <p className="mx-auto mt-2 max-w-md text-[12.5px] leading-relaxed text-muted">
            Add a Claude Skill listing with its description, preview image, category, price, and private Skill file. You can publish it later from Coming Soon.
          </p>
          <Link href="/admin/products/new" className="btn btn-primary btn-sm mt-5">
            <PackagePlus size={13} /> Add Product
          </Link>
        </div>
      ) : (
        <div className="grid-stack gap-3">
          {(products ?? []).map((product) => {
            const banner = bannerUrl(product.banner_path);
            return (
              <div key={product.id} className="card flex flex-wrap items-center gap-4 p-3 sm:flex-nowrap">
                <div className="h-[62px] w-[110px] shrink-0 overflow-hidden rounded-lg border border-line bg-elevated">
                  {banner ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={banner} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[9px] uppercase tracking-wider text-faint">No banner</div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Link href={`/admin/products/${product.id}`} className="truncate text-[13.5px] font-semibold text-paper hover:text-orange-light">
                      {product.name}
                    </Link>
                    <span className={`badge ${product.status === "published" ? "badge-success" : product.status === "archived" ? "badge-neutral" : "badge-warn"}`}>
                      {product.status}
                    </span>
                    {product.is_featured && (
                      <span className="badge badge-orange">
                        <Star size={9} fill="currentColor" /> Featured
                      </span>
                    )}
                    {product.is_new && <span className="badge badge-info">New</span>}
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-[11.5px] text-faint">
                    {(product.categories as { name_en?: string } | null)?.name_en ?? "No niche"} ·{" "}
                    {product.is_free ? "Free" : product.price_php !== null ? formatMoney(product.price_php, "PHP") : formatMoney(product.price_usd, "USD")} ·{" "}
                    {product.status === "published" ? `Published ${formatDate(product.published_at)}` : product.status === "coming_soon" ? `Expected ${product.expected_release_date ? formatDate(product.expected_release_date) : "date not set"}` : `Created ${formatDate(product.created_at)}`}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <Link href={`/admin/products/${product.id}`} className="btn btn-secondary btn-sm">
                    <Edit3 size={12} /> Edit
                  </Link>
                  {["published", "coming_soon"].includes(product.status) && (
                    <Link href={`/product/${product.slug}`} target="_blank" className="btn btn-ghost btn-sm">
                      View <ArrowRight size={12} />
                    </Link>
                  )}
                  <ProductStatusControl id={product.id} status={product.status} notifyProductUpdates={product.notify_product_updates ?? true} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
