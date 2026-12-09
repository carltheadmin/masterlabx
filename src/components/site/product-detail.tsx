import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  CreditCard,
  FileText,
  Gift,
  Info,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Video,
} from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import type { Product } from "@/lib/types";
import { formatMoney, productPriceLabel, toYouTubeEmbed, bannerUrl } from "@/lib/format";
import { ProductCard } from "@/components/site/product-card";

export function ProductDetail({
  product,
  locale,
  related,
  authenticated,
}: {
  product: Product;
  locale: Locale;
  related: Product[];
  authenticated: boolean;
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
  const embed = product.sample_video_url ? toYouTubeEmbed(product.sample_video_url) : null;
  const directVideo = product.sample_video_url && !embed ? product.sample_video_url : null;

  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-0 h-[420px] w-[560px] rounded-full opacity-40 blur-[120px]"
        style={{ background: "radial-gradient(circle, rgba(112,40,232,0.25), transparent 70%)" }}
      />
      <div className="container-x relative py-8 md:py-12">
        <Link href="/store" className="inline-flex items-center gap-1.5 text-[12.5px] text-faint transition-colors hover:text-white">
          <ArrowLeft size={14} /> {t(locale, "common.backToStore")}
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-line bg-[#0d0b13]">
              {banner ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={banner} alt={product.banner_alt || title} className="aspect-video w-full object-cover" />
              ) : (
                <div className="flex aspect-video w-full items-center justify-center bg-[radial-gradient(circle_at_50%_40%,rgba(112,40,232,0.18),transparent_65%)]">
                  <img src="/brand/masterlabx-wordmark.png" alt="MasterLabX" className="h-12 w-auto opacity-80" />
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              {category && <span className="badge badge-neutral">{category}</span>}
              {product.is_featured && <span className="badge badge-purple">{t(locale, "common.featured")}</span>}
              {product.is_new && <span className="badge badge-neutral">{t(locale, "common.new")}</span>}
              {product.is_free && <span className="badge badge-success">{t(locale, "common.free")}</span>}
              {product.sample_video_url && (
                <span className="badge badge-info">
                  <PlayCircle size={10} /> {locale === "fil" ? "May sample video" : "Sample video"}
                </span>
              )}
            </div>

            <h1 className="mt-4 text-[clamp(1.9rem,3.4vw,2.8rem)] text-white">{title}</h1>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">{shortDesc}</p>

            <div className="prose-mlx mt-8 whitespace-pre-line">{fullDesc}</div>

            {(features.length > 0 || benefits.length > 0) && (
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {features.length > 0 && (
                  <div className="card p-5">
                    <h2 className="flex items-center gap-2 text-[14px] text-white">
                      <Sparkles size={15} className="text-purple-bright" /> {locale === "fil" ? "Mga Feature" : "Features"}
                    </h2>
                    <ul className="mt-3 space-y-2">
                      {features.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-[13px] leading-relaxed text-muted">
                          <Check size={14} className="mt-0.5 shrink-0 text-purple-bright" /> {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {benefits.length > 0 && (
                  <div className="card p-5">
                    <h2 className="flex items-center gap-2 text-[14px] text-white">
                      <BadgeCheck size={15} className="text-purple-bright" /> {locale === "fil" ? "Mga Benepisyo" : "Benefits"}
                    </h2>
                    <ul className="mt-3 space-y-2">
                      {benefits.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-[13px] leading-relaxed text-muted">
                          <Check size={14} className="mt-0.5 shrink-0 text-purple-bright" /> {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {product.sample_video_url && (
              <section className="mt-10" aria-labelledby="sample-video">
                <h2 id="sample-video" className="flex items-center gap-2 text-[18px] text-white">
                  <PlayCircle size={18} className="text-purple-bright" />
                  {product.sample_video_title || (locale === "fil" ? "Public sample video" : "Public sample video")}
                </h2>
                <p className="mt-1.5 text-[12px] text-faint">
                  {locale === "fil"
                    ? "Isang pampublikong sample lamang kada produkto. Ang kumpletong video guide ay pribadong ipinapadala pagkatapos ng bayad."
                    : "One public sample per product. The full video guide is delivered privately after purchase."}
                </p>
                <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-black">
                  {embed ? (
                    <iframe
                      src={embed}
                      title={`${title} — sample video`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      loading="lazy"
                      className="aspect-video w-full"
                    />
                  ) : directVideo ? (
                    <video controls preload="metadata" className="aspect-video w-full" src={directVideo}>
                      <track kind="captions" />
                    </video>
                  ) : null}
                </div>
              </section>
            )}

            <section className="mt-10 rounded-2xl border border-line bg-[#0b0910] p-5">
              <h2 className="flex items-center gap-2 text-[15px] text-white">
                <ShieldCheck size={16} className="text-purple-bright" />
                {locale === "fil" ? "Paano ito dumarating" : "How this is delivered"}
              </h2>
              <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
                {locale === "fil"
                  ? "Manu-manong sinusuri ng admin ang bayad. Pagkatapos ma-verify, ipinapadala sa iyong rehistradong Gmail ang tatlong file: ang Claude Skill, ang bonus Masterprompt, at ang kumpletong video guide. Tingnan ang Inbox, Spam, at Promotions."
                  : "The admin reviews your payment manually. After verification, three files are sent to your registered Gmail: the Claude Skill, the bonus Masterprompt, and the full video guide. Check Inbox, Spam, and Promotions."}
              </p>
            </section>
          </div>

          <aside className="lg:col-span-5">
            <div className="sticky top-[132px] space-y-4">
              <div className="card overflow-hidden">
                <div className="border-b border-line/80 bg-[#15111f] px-5 py-4">
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-faint">{t(locale, "common.price")}</p>
                  <p className="mt-1 font-[family-name:var(--font-display)] text-[30px] font-bold leading-none text-white">{price}</p>
                  {!product.is_free && product.price_php !== null && product.price_usd > 0 && (
                    <p className="mt-1 text-[11.5px] text-faint">USD {formatMoney(product.price_usd, "USD")}</p>
                  )}
                </div>
                <div className="p-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-lilac">
                    {product.is_free
                      ? locale === "fil"
                        ? "Libreng produkto"
                        : "Free product"
                      : locale === "fil"
                        ? "Kasama sa bayad"
                        : "Included in every paid order"}
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {[
                      { icon: FileText, label: locale === "fil" ? "Ang Claude Skill file" : "The Claude Skill file" },
                      { icon: Gift, label: locale === "fil" ? "Bonus Masterprompt" : "Bonus Masterprompt" },
                      { icon: Video, label: locale === "fil" ? "Kumpletong video guide" : "Full video guide" },
                      ...(product.sample_video_url
                        ? [{ icon: PlayCircle, label: locale === "fil" ? "Isang public sample video" : "One public sample video" }]
                        : []),
                    ].map((item) => (
                      <li key={item.label} className="flex items-start gap-2.5 text-[13px] text-muted">
                        <item.icon size={14} className="mt-0.5 shrink-0 text-purple-bright" />
                        {item.label}
                      </li>
                    ))}
                  </ul>

                  {product.requires_skill_note && (
                    <p className="mt-4 flex items-start gap-2 rounded-lg border border-line bg-[#0b0910] px-3 py-2.5 text-[11.5px] leading-relaxed text-faint">
                      <Info size={13} className="mt-0.5 shrink-0 text-purple-bright" /> {product.requires_skill_note}
                    </p>
                  )}

                  <Link href={`/checkout/${product.id}`} className="btn btn-primary btn-lg mt-5 w-full">
                    {product.is_free ? t(locale, "checkout.claimFree") : t(locale, "common.buyNow")} <ArrowRight size={16} />
                  </Link>
                  <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-faint">
                    <CreditCard size={12} /> {t(locale, "checkout.onePerOrder")}{" "}
                    {authenticated ? "" : locale === "fil" ? "Mag-log in muna." : "Log in to order."}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-line bg-[#0b0910] px-4 py-3.5">
                <p className="text-[11.5px] font-semibold text-white">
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
          <section className="mt-16 border-t border-line/70 pt-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow mb-2">{locale === "fil" ? "Kaugnay" : "More to explore"}</p>
                <h2 className="h2 text-white">{locale === "fil" ? "Iba pang Claude Skills" : "Other Claude Skills"}</h2>
              </div>
              <Link href="/store" className="btn btn-secondary btn-sm">
                {t(locale, "common.exploreStore")} <ArrowRight size={14} />
              </Link>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} locale={locale} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
