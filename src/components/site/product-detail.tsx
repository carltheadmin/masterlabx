import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  Clock3,
  CreditCard,
  Download,
  FileText,
  Info,
  PlayCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import type { Product } from "@/lib/types";
import { formatMoney, productPriceLabel, sampleVideoUrl, isDirectVideoUrl, bannerUrl } from "@/lib/format";
import { ProductCard } from "@/components/site/product-card";
import { Logo } from "@/components/site/logo";

export function ProductDetail({
  product,
  locale,
  related,
  authenticated,
  ownedOrderId,
}: {
  product: Product;
  locale: Locale;
  related: Product[];
  authenticated: boolean;
  ownedOrderId?: string;
}) {
  const title = locale === "fil" && product.name_fil ? product.name_fil : product.name;
  const shortDesc = locale === "fil" && product.short_desc_fil ? product.short_desc_fil : product.short_desc;
  const fullDesc = locale === "fil" && product.full_desc_fil ? product.full_desc_fil : product.full_desc;
  const features = locale === "fil" && product.features_fil.length > 0 ? product.features_fil : product.features;
  const benefits = locale === "fil" && product.benefits_fil.length > 0 ? product.benefits_fil : product.benefits;
  const category = product.categories
    ? locale === "fil" && product.categories.name_fil
      ? product.categories.name_fil
      : product.categories.name_en
    : null;
  const price = productPriceLabel(product, locale, t(locale, "common.free"));
  const banner = bannerUrl(product.banner_path);
  // An uploaded MP4 always wins. It lives in the public `banners` bucket, so the
  // browser can stream it directly with range requests and native controls.
  // Same-origin endpoint: forwards Range requests so seeking works, and keeps
  // working even if the storage host is unreachable from the viewer's network.
  const uploadedVideo = product.sample_video_path ? `/api/public/sample-video/${product.id}` : sampleVideoUrl(null);
  const legacyUrl = product.sample_video_url ?? null;
  // Only self-hosted files play here: an uploaded MP4 from the admin console, or
  // a direct .mp4/.webm link. YouTube/Vimeo embeds were removed on request so no
  // sample ever depends on an external site.
  const directVideo = uploadedVideo ?? (legacyUrl && isDirectVideoUrl(legacyUrl) ? legacyUrl : null);
  const hasVideo = Boolean(directVideo);

  return (
    <div className="relative overflow-x-clip">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[460px]">
        <div className="grid-bg absolute inset-0" />
        <div
          className="absolute -top-40 left-1/2 h-[400px] w-[760px] -translate-x-1/2 rounded-full opacity-45 blur-[120px]"
          style={{ background: "radial-gradient(ellipse, rgba(184,148,62,0.3), transparent 70%)" }}
        />
      </div>
      <div className="container-x relative pb-28 pt-6 md:pb-20 md:pt-8 lg:pb-20">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[11.5px] text-faint">
          <Link href="/store" className="inline-flex items-center gap-1.5 transition-colors hover:text-paper">
            <ArrowLeft size={13} /> {t(locale, "common.backToStore")}
          </Link>
          {category && (
            <>
              <span className="text-paper/20">/</span>
              <span className="truncate text-muted">{category}</span>
            </>
          )}
        </nav>

        <div className="grid-stack mt-6 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="group overflow-hidden rounded-[18px] border border-line/70 bg-elevated shadow-[0_30px_80px_-50px_rgba(0,0,0,0.9)]">
              {banner ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={banner} alt={product.banner_alt || title} className="aspect-video h-auto w-full max-w-full object-cover" />
              ) : (
                <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_40%,rgba(184,148,62,0.2),transparent_65%)]">
                  <Logo height={22} className="opacity-90" />
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {category && <span className="badge badge-neutral">{category}</span>}
              {product.is_featured && <span className="badge badge-orange">{t(locale, "common.featured")}</span>}
              {product.is_new && <span className="badge badge-neutral">{t(locale, "common.new")}</span>}
              {product.status === "coming_soon" && <span className="badge badge-warn"><Clock3 size={10} /> Coming Soon</span>}
              {product.is_free && <span className="badge badge-success">{t(locale, "common.free")}</span>}
              {hasVideo && (
                <span className="badge badge-info">
                  <PlayCircle size={10} /> {locale === "fil" ? "May sample video" : "Sample video"}
                </span>
              )}
            </div>

            <h1 className="break-token mt-4 text-[clamp(1.6rem,3.4vw,2.6rem)] leading-[1.12] tracking-[-0.038em] text-paper">{title}</h1>
            <p className="break-token mt-4 text-[14.5px] leading-relaxed text-muted">{shortDesc}</p>
            {product.status === "coming_soon" && product.expected_release_date && (
              <p className="mt-3 inline-flex items-center gap-2 rounded-lg border border-orange/20 bg-orange/8 px-3 py-2 text-[11.5px] text-orange-light"><Clock3 size={13} /> Expected release {new Date(`${product.expected_release_date}T00:00:00`).toLocaleDateString(locale === "fil" ? "fil-PH" : "en-PH", { dateStyle: "medium" })}</p>
            )}

            <div className="prose-mlx break-token mt-8 whitespace-pre-line border-t border-line/70 pt-8">{fullDesc}</div>

            {(features.length > 0 || benefits.length > 0) && (
              <div className="grid-stack mt-8 gap-4 sm:grid-cols-2">
                {features.length > 0 && (
                  <div className="card p-5">
                    <h2 className="flex items-center gap-2 text-[14px] text-paper">
                      <Sparkles size={15} className="text-orange-bright" /> {locale === "fil" ? "Mga Feature" : "Features"}
                    </h2>
                    <ul className="mt-3 space-y-2">
                      {features.map((item) => (
                        <li key={item} className="break-token flex items-start gap-2 text-[13px] leading-relaxed text-muted">
                          <Check size={14} className="mt-0.5 shrink-0 text-orange-bright" /> {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {benefits.length > 0 && (
                  <div className="card p-5">
                    <h2 className="flex items-center gap-2 text-[14px] text-paper">
                      <BadgeCheck size={15} className="text-orange-bright" /> {locale === "fil" ? "Mga Benepisyo" : "Benefits"}
                    </h2>
                    <ul className="mt-3 space-y-2">
                      {benefits.map((item) => (
                        <li key={item} className="break-token flex items-start gap-2 text-[13px] leading-relaxed text-muted">
                          <Check size={14} className="mt-0.5 shrink-0 text-orange-bright" /> {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {hasVideo && (
              <section className="mt-10" aria-labelledby="sample-video">
                <h2 id="sample-video" className="break-token flex items-center gap-2 text-[17px] tracking-[-0.025em] text-paper">
                  <PlayCircle size={18} className="text-orange-bright" />
                  {product.sample_video_title || (locale === "fil" ? "Public sample video" : "Public sample video")}
                </h2>
                <p className="mt-1.5 text-[12px] text-faint">
                  {locale === "fil"
                  ? "Opsyonal na sample lamang ito ng public preview; hindi ito dagdag na produkto sa iyong order."
                  : "This optional public preview demonstrates the Skill; it is not a separate download included with the order."}
                </p>
                <div className="mt-4 w-full overflow-hidden rounded-2xl border border-line bg-black">
                  {directVideo ? (
                    <video
                      controls
                      playsInline
                      preload="metadata"
                      controlsList="nodownload"
                      poster={banner ?? undefined}
                      className="aspect-video w-full bg-black"
                      src={directVideo}
                    >
                      Your browser cannot play this video inline.{" "}
                      <a href={directVideo} className="underline">
                        Download the sample video
                      </a>
                      .
                    </video>
                  ) : null}
                </div>
              </section>
            )}

            <section className="mt-10 rounded-2xl border border-line bg-ink-2 p-5">
              <h2 className="flex items-center gap-2 text-[15px] text-paper">
                <ShieldCheck size={16} className="text-orange-bright" />
                {locale === "fil" ? "Paano ito dumarating" : "How this is delivered"}
              </h2>
              <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
                {locale === "fil"
                  ? "Manu-manong sinusuri ng admin ang bayad. Kapag naaprubahan at naipadala ang digital delivery, makikita mo ang custom na message at download link sa iyong pribadong order history at sa email."
                  : "An admin reviews each receipt manually. After payment approval and delivery, revisit the Skill’s custom message and download link in your private order history and email."}
              </p>
            </section>
          </div>

          <aside className="lg:col-span-5">
            <div className="space-y-3.5 lg:sticky lg:top-[calc(var(--sticky-offset)+8px)]">
              <div className="card overflow-hidden">
                <div className="border-b border-line/70 bg-white/[0.02] px-5 py-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-faint">{t(locale, "common.price")}</p>
                  <p className="mt-1.5 font-[family-name:var(--font-display)] text-[30px] font-bold leading-none tracking-[-0.04em] text-paper">{price}</p>
                  {!product.is_free && product.price_php !== null && product.price_usd > 0 && (
                    <p className="mt-1.5 text-[11.5px] text-faint">USD {formatMoney(product.price_usd, "USD")}</p>
                  )}
                </div>
                <div className="p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-orange-light">
                    {locale === "fil" ? "Claude AI Skill" : "Claude AI Skill file"}
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    <li className="break-token flex items-start gap-2.5 text-[13px] text-muted"><FileText size={14} className="mt-0.5 shrink-0 text-orange-bright" /> {locale === "fil" ? "Claude Skill file" : "Claude Skill file"}</li>
                    {hasVideo && <li className="break-token flex items-start gap-2.5 text-[13px] text-muted"><PlayCircle size={14} className="mt-0.5 shrink-0 text-orange-bright" /> {locale === "fil" ? "Public sample preview" : "Public sample preview"}</li>}
                  </ul>

                  {product.requires_skill_note && (
                    <p className="break-token mt-4 flex items-start gap-2 rounded-lg border border-line bg-ink-2 px-3 py-2.5 text-[11.5px] leading-relaxed text-faint">
                      <Info size={13} className="mt-0.5 shrink-0 text-orange-bright" /> {product.requires_skill_note}
                    </p>
                  )}

                  {ownedOrderId ? (
                    <Link href={`/account/orders/${ownedOrderId}`} className="btn btn-secondary btn-lg mt-5 w-full"><Download size={15} /> {locale === "fil" ? "Access Your Files" : "Access Your Files"} <ArrowRight size={14} /></Link>
                  ) : product.status === "coming_soon" ? (
                    <span className="btn btn-ghost btn-lg mt-5 w-full cursor-not-allowed opacity-75" aria-disabled="true"><Clock3 size={15} /> {locale === "fil" ? "Paparating" : "Coming Soon"}</span>
                  ) : (
                    <Link href={`/checkout/${product.id}`} className="btn btn-primary btn-lg mt-5 w-full">
                      {product.is_free ? t(locale, "checkout.claimFree") : t(locale, "common.buyNow")} <ArrowRight size={16} />
                    </Link>
                  )}
                  {!ownedOrderId && product.status === "published" && <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-faint"><CreditCard size={12} className="shrink-0" /> {locale === "fil" ? "Walang account na kailangan. Gmail at resibo lang." : "No account needed. Just your Gmail and receipt."}</p>}
                  <p className="mt-1 text-center text-[10.5px] text-faint/80">
                    {authenticated
                      ? locale === "fil"
                        ? "Naka-log in ka — makikita rin ang order sa account mo."
                        : "You're signed in — this order also appears in your account."
                      : locale === "fil"
                        ? "Makakakuha ka ng pribadong link para sa status."
                        : "You'll get a private link to track it."}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-line/70 bg-ink-2 px-4 py-3.5">
                <p className="text-[11.5px] font-semibold text-paper">
                  {locale === "fil" ? "Personal use na lisensya" : "Personal-use license"}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-faint">
                  {locale === "fil"
                    ? "Maaari mong gamitin at i-customize para sa sarili mong proyekto. Bawal ang muling pagbebenta o pagbabahagi ng orihinal na file."
                    : "Use and customize for your own projects. Reselling or sharing the original files is not permitted."}{" "}
                  <Link href="/legal/license" className="link">
                    {locale === "fil" ? "Basahin" : "Read the license"}
                  </Link>
                </p>
              </div>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mt-16 border-t border-line/70 pt-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow mb-3">{locale === "fil" ? "Kaugnay" : "More to explore"}</p>
                <h2 className="h2 text-paper">{locale === "fil" ? "Iba pang Claude Skills" : "Other Claude Skills"}</h2>
              </div>
              <Link href="/store" className="btn btn-secondary btn-sm">
                {t(locale, "common.exploreStore")} <ArrowRight size={13} />
              </Link>
            </div>
            <div className="grid-stack mt-8 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} locale={locale} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile purchase bar: keeps the price and the buying action reachable at any scroll depth. */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line/70 bg-ink/[0.94] backdrop-blur-xl lg:hidden">
        <div className="container-x flex items-center justify-between gap-3 py-3">
          <div className="min-w-0">
            <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-faint">{t(locale, "common.price")}</p>
            <p className="truncate font-[family-name:var(--font-display)] text-[18px] font-bold leading-tight tracking-[-0.03em] text-paper">
              {price}
            </p>
          </div>
          {ownedOrderId ? (
            <Link href={`/account/orders/${ownedOrderId}`} className="btn btn-secondary btn-sm shrink-0 px-4!"><Download size={12} /> Access files</Link>
          ) : product.status === "coming_soon" ? (
            <span className="btn btn-ghost btn-sm shrink-0 cursor-not-allowed px-4! opacity-75" aria-disabled="true"><Clock3 size={12} /> Coming soon</span>
          ) : (
            <Link href={`/checkout/${product.id}`} className="btn btn-primary btn-sm shrink-0 px-4!">{product.is_free ? t(locale, "checkout.claimFree") : t(locale, "common.buyNow")} <ArrowRight size={13} /></Link>
          )}
        </div>
      </div>
    </div>
  );
}
