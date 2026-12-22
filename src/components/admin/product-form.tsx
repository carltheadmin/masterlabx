"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  AlertTriangle, ArrowLeft, Eye, EyeOff, Film, Gift, Image as ImageIcon, Loader2, Save, Sparkles, Trash2,
} from "lucide-react";
import type { Category, Product } from "@/lib/types";
import { initialState } from "@/components/ui/form";
import { saveProductAction, deleteProductAction } from "@/lib/actions/admin-products";
import type { FormState } from "@/lib/actions/auth";
import { UploadField, type UploadedFile } from "@/components/admin/upload-field";
import { bannerUrl, slugify } from "@/lib/format";

type Props = {
  mode: "new" | "edit";
  product?: Product | null;
  categories: Category[];
  saved?: boolean;
  error?: string;
};

export function ProductForm({ mode, product, categories, saved, error }: Props) {
  const [state, formAction, pending] = useActionState(saveProductAction as (s: FormState | undefined, f: FormData) => Promise<FormState>, initialState);
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [isFree, setIsFree] = useState(product?.is_free ? "true" : "false");
  const [status, setStatus] = useState(product?.status ?? "draft");
  const [banner, setBanner] = useState<UploadedFile | null>(null);
  const [skill, setSkill] = useState<UploadedFile | null>(null);
  const [masterprompt, setMasterprompt] = useState<UploadedFile | null>(null);
  const [videoGuide, setVideoGuide] = useState<UploadedFile | null>(null);
  const [sampleVideo, setSampleVideo] = useState<UploadedFile | null>(null);
  const [confirmDelete, setConfirmDelete] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);

  const initialBanner = product?.banner_path
    ? { path: product.banner_path, url: bannerUrl(product.banner_path), name: product.banner_path.split("/").pop() ?? "banner" }
    : null;

  // The stored sample video lives in the public banners bucket, so its URL is
  // deterministic and can be previewed straight away.
  const initialSampleVideo = product?.sample_video_path
    ? {
        path: product.sample_video_path,
        url: `/api/public/sample-video/${product.id}`,
        name: product.sample_video_path.split("/").pop() ?? "sample.mp4",
      }
    : null;

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1 basis-full sm:basis-auto">
          <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-[11.5px] text-faint hover:text-paper">
            <ArrowLeft size={12} /> Products
          </Link>
          <h1 className="break-token mt-1 text-[clamp(1.3rem,2.2vw,1.65rem)] text-paper">
            {mode === "new" ? "Add a Claude Skill" : product?.name}
          </h1>
          <p className="break-token mt-1 text-[12px] text-muted">
            {mode === "new"
              ? "Publish a new product without touching code. Save a draft as many times as you need."
              : `Editing ${product?.slug} · last updated ${product ? new Date(product.updated_at).toLocaleString() : ""}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {product?.status === "published" && (
            <Link href={`/product/${product.slug}`} target="_blank" className="btn btn-secondary btn-sm">
              <Eye size={13} /> View live
            </Link>
          )}
          <button type="submit" form="product-form" className="btn btn-primary btn-sm" disabled={pending}>
            {pending ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} Save product
          </button>
        </div>
      </div>

      {(saved || error || state.message) && (
        <div
          className={`mb-4 flex items-start gap-2 rounded-xl border px-3.5 py-3 text-[12px] leading-relaxed ${
            error || (!state.ok && state.message)
              ? "border-[rgba(248,113,113,0.3)] bg-[rgba(239,68,68,0.07)] text-red-300"
              : "border-[rgba(52,211,153,0.3)] bg-[rgba(16,185,129,0.07)] text-emerald-300"
          }`}
          role="status"
        >
          <AlertTriangle size={14} className="mt-0.5 shrink-0" />
          <span>
            {error === "missing_files"
              ? "This product cannot be published until the Claude Skill, bonus Masterprompt, and full video guide files are uploaded."
              : error === "has_orders"
                ? "This product has orders, so it was archived instead of deleted to preserve customer records."
                : error === "save_failed"
                  ? "The product status could not be saved. Please try again."
                  : state.message ||
                  "Product saved. Published products appear in the store, Latest Products, and the homepage immediately."}
          </span>
        </div>
      )}

      <form id="product-form" action={formAction} className="grid-stack gap-4 lg:grid-cols-[1fr_340px]">
        {product?.id && <input type="hidden" name="id" value={product.id} />}
        <input type="hidden" name="status" value={status} />
        <input type="hidden" name="isFree" value={isFree} />

        <div className="space-y-4">
          <section className="card p-5">
            <h2 className="text-[14px] text-paper">Product details</h2>
            <p className="mt-0.5 text-[11.5px] text-faint">English is required. Filipino is optional and falls back to English.</p>
            <div className="mt-4 space-y-4">
              <div className="grid-stack gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="name">Product name (English) *</label>
                  <input
                    id="name"
                    name="name"
                    required
                    minLength={3}
                    maxLength={120}
                    defaultValue={product?.name ?? ""}
                    onChange={(event) => {
                      setName(event.target.value);
                      if (mode === "new") setSlug(slugify(event.target.value));
                    }}
                    className="field"
                    placeholder="e.g. Viral Caption Engine"
                  />
                  {state.errors?.name && <p className="error-text">{state.errors.name}</p>}
                </div>
                <div>
                  <label className="label" htmlFor="nameFil">Pangalan (Filipino)</label>
                  <input id="nameFil" name="nameFil" maxLength={120} defaultValue={product?.name_fil ?? ""} className="field" placeholder="Opsyonal" />
                </div>
              </div>

              <div>
                <label className="label" htmlFor="slug">URL slug *</label>
                <input
                  id="slug"
                  name="slug"
                  required
                  minLength={2}
                  maxLength={70}
                  value={slug}
                  onChange={(event) => setSlug(slugify(event.target.value))}
                  className="field font-mono text-[13px]"
                  placeholder="viral-caption-engine"
                />
                <p className="help">/product/{slug || "your-product"}</p>
                {state.errors?.slug && <p className="error-text">{state.errors.slug}</p>}
              </div>

              <div className="grid-stack gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="shortDesc">Short description (English) *</label>
                  <textarea id="shortDesc" name="shortDesc" required minLength={20} maxLength={300} defaultValue={product?.short_desc ?? ""} className="field min-h-[90px]!" placeholder="One or two sentences shown on product cards." />
                  {state.errors?.shortDesc && <p className="error-text">{state.errors.shortDesc}</p>}
                </div>
                <div>
                  <label className="label" htmlFor="shortDescFil">Maikling deskripsyon (Filipino)</label>
                  <textarea id="shortDescFil" name="shortDescFil" maxLength={300} defaultValue={product?.short_desc_fil ?? ""} className="field min-h-[90px]!" placeholder="Opsyonal" />
                </div>
              </div>

              <div className="grid-stack gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="fullDesc">Full description (English) *</label>
                  <textarea id="fullDesc" name="fullDesc" required minLength={40} maxLength={8000} defaultValue={product?.full_desc ?? ""} className="field min-h-[190px]!" placeholder="What the skill does, who it is for, and what the customer can expect." />
                  {state.errors?.fullDesc && <p className="error-text">{state.errors.fullDesc}</p>}
                </div>
                <div>
                  <label className="label" htmlFor="fullDescFil">Buong deskripsyon (Filipino)</label>
                  <textarea id="fullDescFil" name="fullDescFil" maxLength={8000} defaultValue={product?.full_desc_fil ?? ""} className="field min-h-[190px]!" placeholder="Opsyonal" />
                </div>
              </div>

              <div className="grid-stack gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="features">Features (English)</label>
                  <textarea id="features" name="features" maxLength={2000} defaultValue={(product?.features ?? []).join("\n")} className="field min-h-[110px]!" placeholder={"One per line\nWorks with Claude Projects\nIncludes examples"} />
                  <p className="help">One feature per line (max 12).</p>
                </div>
                <div>
                  <label className="label" htmlFor="featuresFil">Features (Filipino)</label>
                  <textarea id="featuresFil" name="featuresFil" maxLength={2000} defaultValue={(product?.features_fil ?? []).join("\n")} className="field min-h-[110px]!" placeholder="Opsyonal" />
                </div>
                <div>
                  <label className="label" htmlFor="benefits">Benefits (English)</label>
                  <textarea id="benefits" name="benefits" maxLength={2000} defaultValue={(product?.benefits ?? []).join("\n")} className="field min-h-[110px]!" placeholder={"One per line\nSaves drafting time"} />
                </div>
                <div>
                  <label className="label" htmlFor="benefitsFil">Benefits (Filipino)</label>
                  <textarea id="benefitsFil" name="benefitsFil" maxLength={2000} defaultValue={(product?.benefits_fil ?? []).join("\n")} className="field min-h-[110px]!" placeholder="Opsyonal" />
                </div>
              </div>

              <div>
                <label className="label" htmlFor="requiresSkillNote">Product note / requirements</label>
                <input id="requiresSkillNote" name="requiresSkillNote" maxLength={500} defaultValue={product?.requires_skill_note ?? ""} className="field" placeholder="e.g. Requires a Claude Pro account" />
              </div>
            </div>
          </section>

          <section className="card p-5">
            <h2 className="flex items-center gap-2 text-[14px] text-paper">
              <ImageIcon size={15} className="text-orange-bright" /> Product banner
            </h2>
            <p className="mt-0.5 text-[11.5px] text-faint">Recommended 1280×720 (16:9). JPG, PNG, WebP, or AVIF up to 5 MB. Uploads are cropped to 16:9 and optimised automatically.</p>
            <div className="mt-3">
              <UploadField
                purpose="banner"
                productId={product?.id}
                label="16:9 banner"
                hint="Recommended 1280 × 720 · 16:9"
                accept="image/jpeg,image/png,image/webp,image/avif"
                maxMb={5}
                imagePreview
                initial={initialBanner}
                onUploaded={setBanner}
                hiddenName="bannerUpload"
              />
            </div>
            <label className="mt-2 flex items-center gap-2 text-[11.5px] text-faint">
              <input type="checkbox" name="removeBanner" value="true" className="h-3.5 w-3.5 accent-[#B8943E]" />
              Remove the current banner when saving
            </label>
          </section>

          <section className="card p-5">
            <h2 className="flex items-center gap-2 text-[14px] text-paper">
              <Gift size={15} className="text-orange-bright" /> Private product files
            </h2>
            <p className="mt-0.5 text-[11.5px] text-faint">
              Stored in a private bucket. Never exposed publicly — delivered manually through Gmail. Paid products cannot be published without all three.
            </p>
            <div className="mt-4 grid-stack gap-4 sm:grid-cols-3">
              <UploadField
                purpose="product-skill"
                productId={product?.id}
                label="Claude Skill file"
                hint="PDF, ZIP, DOCX, MD · max 50 MB"
                accept=".pdf,.zip,.md,.txt,.docx,application/pdf,application/zip,text/markdown,text/plain"
                maxMb={50}
                required
                initial={product?.skill_file_path ? { path: product.skill_file_path, url: null, name: product.skill_file_path.split("/").pop() ?? "skill" } : null}
                onUploaded={setSkill}
                hiddenName="skillUpload"
              />
              <UploadField
                purpose="product-masterprompt"
                productId={product?.id}
                label="Bonus Masterprompt"
                hint="PDF, DOCX, MD, TXT · max 50 MB"
                accept=".pdf,.md,.txt,.docx,application/pdf,text/markdown,text/plain"
                maxMb={50}
                required
                initial={product?.masterprompt_file_path ? { path: product.masterprompt_file_path, url: null, name: product.masterprompt_file_path.split("/").pop() ?? "masterprompt" } : null}
                onUploaded={setMasterprompt}
                hiddenName="masterpromptUpload"
              />
              <UploadField
                purpose="product-video"
                productId={product?.id}
                label="Full video guide"
                hint="MP4, WebM, MOV, or PDF · max 50 MB"
                accept=".mp4,.webm,.mov,.pdf,video/mp4,video/webm,video/quicktime,application/pdf"
                maxMb={50}
                required
                initial={product?.video_guide_path ? { path: product.video_guide_path, url: null, name: product.video_guide_path.split("/").pop() ?? "video-guide" } : null}
                onUploaded={setVideoGuide}
                hiddenName="videoGuideUpload"
              />
            </div>
            <p className="mt-3 rounded-lg border border-line bg-ink-2 px-3 py-2 text-[11px] leading-relaxed text-faint">
              Keep the delivered guide within 50 MB. The files in this section are private: they are only downloadable from this admin
              screen with a 15-minute signed link, so nothing here is ever exposed on the public product page.
            </p>
          </section>

          <section className="card p-5">
            <h2 className="flex items-center gap-2 text-[14px] text-paper">
              <Film size={15} className="text-orange-bright" /> Public sample video
            </h2>
            <p className="mt-0.5 text-[11.5px] text-faint">Exactly one optional public sample per product. The private full video guide above is separate.</p>
            <div className="mt-3 grid-stack gap-3">
              <UploadField
                purpose="sample-video"
                productId={product?.id}
                label="Sample video (MP4)"
                hint="MP4 or WebM · up to 50 MB · played inline on the product page"
                accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime"
                maxMb={50}
                videoPreview
                initial={initialSampleVideo}
                onUploaded={setSampleVideo}
                hiddenName="sampleVideoUpload"
              />
              <p className="rounded-lg border border-line bg-ink-2 px-3 py-2 text-[11px] leading-relaxed text-faint">
                Upload the MP4 directly — no YouTube or Vimeo needed. Customers watch it on the product page with native
                playback controls. Replacing it deletes the old file; removing it clears the sample from the page.
              </p>
              <div>
                <label className="label" htmlFor="sampleVideoTitle">Sample video title</label>
                <input id="sampleVideoTitle" name="sampleVideoTitle" maxLength={140} defaultValue={product?.sample_video_title ?? ""} className="field" placeholder="Optional label shown above the player" />
              </div>
              <details className="rounded-lg border border-line bg-ink-2 px-3 py-2">
                <summary className="cursor-pointer list-none text-[11.5px] font-semibold text-muted [&::-webkit-details-marker]:hidden">
                  Or paste a direct file link
                </summary>
                <div className="mt-2">
                  <label className="label" htmlFor="sampleVideoUrl">Direct video URL</label>
                  <input
                    id="sampleVideoUrl"
                    name="sampleVideoUrl"
                    maxLength={500}
                    defaultValue={product?.sample_video_path ? "" : product?.sample_video_url ?? ""}
                    className="field"
                    placeholder="https://…/sample.mp4"
                    type="url"
                  />
                  {state.errors?.sampleVideoUrl && <p className="error-text">{state.errors.sampleVideoUrl}</p>}
                  <p className="help">
                    Only a direct .mp4/.webm file works here (for example a CDN link). YouTube and Vimeo pages are not
                    accepted — the player is built into the product page. An uploaded video above takes precedence.
                  </p>
                </div>
              </details>
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="card p-5">
            <h2 className="text-[14px] text-paper">Publishing</h2>
            <div className="mt-3 space-y-2">
              {(["draft", "published", "archived"] as const).map((value) => (
                <label key={value} className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-[12.5px] ${status === value ? "border-orange-bright bg-[rgba(184,148,62,0.1)] text-paper" : "border-line text-muted"}`}>
                  <input type="radio" name="statusChoice" checked={status === value} onChange={() => setStatus(value)} className="h-3.5 w-3.5 accent-[#B8943E]" />
                  <span className="flex-1 capitalize">{value === "published" ? "Published" : value === "draft" ? "Draft (hidden)" : "Archived (hidden)"}</span>
                  {value === "published" ? <Eye size={12} /> : <EyeOff size={12} />}
                </label>
              ))}
            </div>
            <label className="mt-4 flex cursor-pointer items-start gap-2 text-[11.5px] leading-relaxed text-muted">
              <input type="checkbox" name="notifyProductUpdates" value="yes" defaultChecked={product?.notify_product_updates ?? true} className="mt-0.5 h-4 w-4 shrink-0 accent-[#B8943E]" />
              <span>Email subscribers when this product is first published. Uncheck to publish without an email.</span>
            </label>
            <p className="mt-2 text-[11px] leading-relaxed text-faint">
              Publishing requires a niche, a price (or Free), and for paid products all three private files. Editing an already-published product never sends another email.
            </p>
          </section>

          <section className="card p-5">
            <h2 className="text-[14px] text-paper">Price & niche</h2>
            <div className="mt-3 space-y-3">
              <div>
                <span className="label">Product type</span>
                <div className="flex gap-2">
                  {[
                    { value: "false", label: "Paid" },
                    { value: "true", label: "Free" },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setIsFree(option.value)}
                      className={`flex-1 rounded-lg border px-3 py-2 text-[12px] font-semibold ${isFree === option.value ? "border-orange-bright bg-[rgba(184,148,62,0.12)] text-paper" : "border-line text-muted"}`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label" htmlFor="pricePhp">Price (PHP)</label>
                <input id="pricePhp" name="pricePhp" inputMode="decimal" defaultValue={product?.price_php ?? ""} className="field" placeholder="199" disabled={isFree === "true"} />
                {state.errors?.pricePhp && <p className="error-text">{state.errors.pricePhp}</p>}
              </div>
              <div>
                <label className="label" htmlFor="priceUsd">Price (USD)</label>
                <input id="priceUsd" name="priceUsd" inputMode="decimal" defaultValue={product?.price_usd || ""} className="field" placeholder="4.99" disabled={isFree === "true"} />
                <p className="help">Used for international methods (Wise, PayPal).</p>
              </div>
              <div>
                <label className="label" htmlFor="categoryId">Niche / category *</label>
                <select id="categoryId" name="categoryId" required defaultValue={product?.category_id ?? ""} className="field">
                  <option value="" disabled>Choose a niche</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name_en}
                    </option>
                  ))}
                </select>
                {state.errors?.categoryId && <p className="error-text">{state.errors.categoryId}</p>}
                <Link href="/admin/categories" className="mt-1.5 inline-block text-[11px] text-orange-light hover:text-paper">
                  Manage niches
                </Link>
              </div>
            </div>
          </section>

          <section className="card p-5">
            <h2 className="text-[14px] text-paper">Badges</h2>
            <div className="mt-3 space-y-2">
              <label className="flex items-center justify-between gap-2 rounded-lg border border-line px-3 py-2 text-[12.5px] text-muted">
                <span className="flex items-center gap-2"><Sparkles size={13} className="text-orange-bright" /> Featured on homepage</span>
                <input type="checkbox" name="isFeatured" value="true" defaultChecked={product?.is_featured ?? false} className="h-4 w-4 accent-[#B8943E]" />
              </label>
              <label className="flex items-center justify-between gap-2 rounded-lg border border-line px-3 py-2 text-[12.5px] text-muted">
                <span>Mark as new</span>
                <input type="checkbox" name="isNew" value="true" defaultChecked={product?.is_new ?? true} className="h-4 w-4 accent-[#B8943E]" />
              </label>
            </div>
          </section>

          <section className="card p-5">
            <h2 className="flex items-center gap-2 text-[14px] text-red-300">
              <Trash2 size={14} /> Danger zone
            </h2>
            {mode === "edit" ? (
              <>
                <p className="mt-1 text-[11px] leading-relaxed text-faint">
                  Deleting removes the product and its private files. If it has orders, it is archived instead so customer records stay intact.
                </p>
                <input
                  value={confirmDelete}
                  onChange={(event) => setConfirmDelete(event.target.value)}
                  className="field mt-3"
                  placeholder="Type DELETE to confirm"
                  aria-label="Type DELETE to confirm"
                />
                <form
                  action={deleteProductAction}
                  onSubmit={(event) => {
                    if (confirmDelete !== "DELETE" || !deleteConfirmed) {
                      event.preventDefault();
                      return;
                    }
                    setDeleting(true);
                  }}
                  className="mt-2"
                >
                  <label className="mb-2 flex items-start gap-2 text-[11px] leading-relaxed text-faint">
                    <input
                      type="checkbox"
                      checked={deleteConfirmed}
                      onChange={(event) => setDeleteConfirmed(event.target.checked)}
                      className="mt-0.5 h-3.5 w-3.5 accent-[#dc2626]"
                    />
                    I understand this cannot be undone.
                  </label>
                  <input type="hidden" name="id" value={product!.id} />
                  <input type="hidden" name="confirm" value={confirmDelete} />
                  <button type="submit" className="btn btn-danger btn-sm w-full" disabled={confirmDelete !== "DELETE" || !deleteConfirmed || deleting}>
                    {deleting ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />} Delete permanently
                  </button>
                </form>
              </>
            ) : (
              <p className="mt-1 text-[11px] text-faint">Save the product before deleting it.</p>
            )}
          </section>

          <section className="card p-5">
            <h2 className="text-[14px] text-paper">Live preview</h2>
            <div className="mt-3 overflow-hidden rounded-xl border border-line bg-panel">
              <div className="aspect-video w-full bg-elevated">
                {banner?.publicUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={banner.publicUrl} alt="Preview" className="h-full w-full object-cover" />
                ) : initialBanner?.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={initialBanner.url} alt="Preview" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-[10px] uppercase tracking-widest text-faint">Banner preview</div>
                )}
              </div>
              <div className="p-3">
                <p className="text-[12.5px] font-semibold text-paper">{name || "Product name"}</p>
                <p className="mt-0.5 line-clamp-2 text-[11px] text-faint">Upload a banner and short description to see the store card.</p>
              </div>
            </div>
          </section>
        </aside>
      </form>
    </div>
  );
}
