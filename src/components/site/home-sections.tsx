import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CircleDollarSign,
  FileText,
  Gift,
  Layers,
  ListChecks,
  Lock,
  PlayCircle,
  Sparkles,
  Video,
} from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import type { Category, Faq, Product, SiteContent } from "@/lib/types";
import { EmptyProducts, ProductBanner, ProductCard } from "@/components/site/product-card";
import { FaqAccordion, FaqPreviewFooter } from "@/components/site/faq-accordion";
import { SectionHeading, StatCard } from "@/components/site/section";
import { Logo } from "@/components/site/logo";

const priceLabel = (product: Product, locale: Locale) => {
  if (product.is_free) return t(locale, "common.free");
  if (product.price_php !== null) return `₱${Number(product.price_php).toLocaleString("en-PH")}`;
  return `$${Number(product.price_usd).toFixed(2)}`;
};

export function Hero({ locale, content, featured }: { locale: Locale; content: SiteContent; featured: Product[] }) {
  const showcase = featured.slice(0, 2);

  return (
    <section className="grid-bg relative overflow-hidden border-b border-white/[0.06]">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="absolute -top-52 left-1/2 h-[620px] w-[1100px] -translate-x-1/2 rounded-full opacity-[0.55] blur-[130px]"
          style={{ background: "radial-gradient(ellipse at center, rgba(255,121,0,0.42), transparent 68%)" }}
        />
        <div
          className="absolute -bottom-64 right-[-12%] h-[520px] w-[520px] rounded-full opacity-40 blur-[120px]"
          style={{ background: "radial-gradient(circle, rgba(255,154,0,0.3), transparent 68%)" }}
        />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
      </div>

      <div className="container-x relative">
        <div className="grid-stack items-center gap-12 py-14 md:py-20 lg:grid-cols-12 lg:gap-14 lg:py-24">
          <div className="lg:col-span-7">
            <p className="eyebrow animate-rise mb-5">{content.hero.eyebrow[locale]}</p>
            <h1 className="h1 animate-rise text-white" style={{ animationDelay: "60ms" }}>
              {content.hero.titleTop[locale]}{" "}
              <span className="relative inline-block">
                <span className="accent text-[1.04em] text-orange-light">{content.hero.titleHighlight[locale]}</span>
                <svg
                  aria-hidden
                  className="absolute -bottom-1.5 left-0 h-2.5 w-full text-orange-bright/70 sm:-bottom-2 sm:h-3"
                  viewBox="0 0 320 12"
                  fill="none"
                  preserveAspectRatio="none"
                >
                  <path d="M2 9.5C70 3 152 2 318 6.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="lede animate-rise mt-7 max-w-[34rem]" style={{ animationDelay: "120ms" }}>
              {content.hero.description[locale]}
            </p>

            <div
              className="animate-rise mt-9 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3"
              style={{ animationDelay: "180ms" }}
            >
              <Link href="/store" className="btn btn-primary btn-lg w-full sm:w-auto">
                {content.hero.primaryLabel[locale]} <ArrowRight size={15} />
              </Link>
              <Link href="/how-it-works" className="btn btn-secondary btn-lg w-full sm:w-auto">
                {content.hero.secondaryLabel[locale]}
              </Link>
            </div>

            <div className="animate-rise mt-10" style={{ animationDelay: "240ms" }}>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-faint">
                {content.hero.includedTitle[locale]}
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {content.hero.included.map((item, index) => {
                  const Icon = index === 0 ? FileText : index === 1 ? Gift : PlayCircle;
                  return (
                    <li
                      key={index}
                      className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] py-1.5 pl-2 pr-3"
                    >
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-orange/20 text-orange-light">
                        <Icon size={11} />
                      </span>
                      <span className="text-[11.5px] font-medium text-muted">{item.title[locale]}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative mx-auto w-full max-w-[440px]">
              <div
                aria-hidden
                className="absolute -inset-8 rounded-[36px] opacity-70 blur-2xl"
                style={{ background: "radial-gradient(circle at 40% 20%, rgba(255,121,0,0.34), transparent 65%)" }}
              />
              <div className="relative overflow-hidden rounded-[20px] border border-white/[0.09] bg-[#151515]/90 shadow-[0_50px_120px_-60px_rgba(255,121,0,0.45)] backdrop-blur-sm">
                <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
                  <Logo height={13} />
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-faint">
                      Library
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-emerald-300">
                      <span className="h-1 w-1 rounded-full bg-emerald-400" />
                      {locale === "fil" ? "Live" : "Live"}
                    </span>
                  </div>
                </div>

                {showcase.length > 0 ? (
                  <div className="space-y-2.5 p-3.5">
                    {showcase.map((product) => (
                      <Link
                        key={product.id}
                        href={`/product/${product.slug}`}
                        className="group flex gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5 transition-colors hover:border-white/[0.14] hover:bg-white/[0.04]"
                      >
                        <div className="relative h-[68px] w-[120px] shrink-0 overflow-hidden rounded-lg bg-[#111111]">
                          {product.banner_path ? (
                            <ProductBanner path={product.banner_path} alt={product.banner_alt || product.name} />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <Logo height={12} className="opacity-80" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1 py-0.5">
                          <p className="truncate text-[12.5px] font-semibold text-white">
                            {locale === "fil" && product.name_fil ? product.name_fil : product.name}
                          </p>
                          <p className="mt-1 flex items-center gap-1 text-[10px] text-faint">
                            <Gift size={9} className="text-orange-bright" /> Masterprompt
                            <span className="text-white/20">·</span>
                            <Video size={9} className="text-orange-bright" /> Video
                          </p>
                          <p className="mt-1.5 text-[12.5px] font-bold text-orange-light">{priceLabel(product, locale)}</p>
                        </div>
                      </Link>
                    ))}
                    <Link
                      href="/store"
                      className="flex items-center justify-between rounded-xl border border-dashed border-white/[0.1] px-3 py-2.5 text-[11px] text-faint transition-colors hover:border-white/[0.18] hover:text-muted"
                    >
                      {locale === "fil" ? "Bagong Claude Skills bawat linggo" : "New Claude Skills added regularly"}
                      <ArrowUpRight size={13} />
                    </Link>
                  </div>
                ) : (
                  <div className="p-4">
                    <div className="space-y-2">
                      {[
                        {
                          icon: FileText,
                          title: "Claude Skill file",
                          body: locale === "fil" ? "Handa nang i-import sa workflow mo." : "Ready to add to your workflow.",
                        },
                        {
                          icon: Gift,
                          title: "Masterprompt",
                          body: locale === "fil" ? "Bonus na prompt, kasama sa bayad." : "Bonus prompt, included in the price.",
                        },
                        {
                          icon: PlayCircle,
                          title: "Full video guide",
                          body:
                            locale === "fil"
                              ? "Pribadong walkthrough pagkatapos ng delivery."
                              : "Private walkthrough after delivery.",
                        },
                      ].map((item) => (
                        <div
                          key={item.title}
                          className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3"
                        >
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-orange/15 text-orange-light">
                            <item.icon size={13} />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[12px] font-semibold text-white">{item.title}</p>
                            <p className="mt-0.5 text-[10.5px] leading-snug text-faint">{item.body}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="mt-3 rounded-lg border border-dashed border-white/[0.1] px-3 py-2 text-center text-[10.5px] text-faint">
                      {locale === "fil"
                        ? "Nag-aantay ng unang paglalathala ng produkto."
                        : "Waiting for the first product to be published."}
                    </p>
                  </div>
                )}
              </div>

              <div className="absolute -bottom-4 left-1/2 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-white/[0.1] bg-panel/95 px-3.5 py-2 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.9)] backdrop-blur sm:flex">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
                  <BadgeCheck size={10} />
                </span>
                <span className="text-[10.5px] font-semibold text-white">
                  {locale === "fil" ? "Manu-manong sinusuri ang bayad" : "Manually verified payments"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TrustBand({ locale, content }: { locale: Locale; content: SiteContent }) {
  const stats = content.trust;
  const showRating = stats.ratingMode === "confirmed" && stats.ratingValue.trim().length > 0;

  return (
    <section className="border-b border-white/[0.06] bg-ink-2">
      <div className="container-x py-8 md:py-10">
        <div className="grid grid-cols-2 gap-y-7 sm:grid-cols-4 sm:divide-x sm:divide-white/[0.07]">
          <div className="sm:pr-6">
            <StatCard value={stats.ordersValue} label={stats.ordersLabel[locale]} />
          </div>
          <div className="sm:px-6">
            {showRating ? (
              <StatCard value={`${stats.ratingValue}/5`} label={stats.ratingLabel[locale]} accent />
            ) : (
              <StatCard
                value={locale === "fil" ? "Hindi pa na-verify" : "Not yet verified"}
                label={stats.ratingLabel[locale]}
                accent
              />
            )}
          </div>
          <div className="sm:px-6">
            <StatCard value={stats.verificationValue} label={stats.verificationLabel[locale]} />
          </div>
          <div className="sm:pl-6">
            <StatCard value={stats.filesValue} label={stats.filesLabel[locale]} />
          </div>
        </div>
        <p className="mt-7 max-w-3xl border-t border-white/[0.06] pt-5 text-[11.5px] leading-relaxed text-faint">
          {stats.note[locale]}
        </p>
      </div>
    </section>
  );
}

export function FeaturedProducts({
  locale,
  content,
  products,
}: {
  locale: Locale;
  content: SiteContent;
  products: Product[];
}) {
  return (
    <section className="section">
      <div className="container-x">
        <SectionHeading
          eyebrow={content.featured.eyebrow[locale]}
          title={content.featured.title[locale]}
          description={content.featured.description[locale]}
          action={
            <Link href="/store" className="btn btn-secondary btn-sm">
              {t(locale, "common.exploreStore")} <ArrowRight size={12} />
            </Link>
          }
        />
        <div className="grid-stack mt-10 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.length > 0 ? (
            products.map((product) => <ProductCard key={product.id} product={product} locale={locale} />)
          ) : (
            <div className="sm:col-span-2 lg:col-span-4">
              <EmptyProducts locale={locale} adminHint />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function LatestProducts({
  locale,
  content,
  products,
}: {
  locale: Locale;
  content: SiteContent;
  products: Product[];
}) {
  if (!content.latest.enabled) return null;
  return (
    <section className="section border-y border-white/[0.06] bg-ink-2">
      <div className="container-x">
        <SectionHeading
          eyebrow={content.latest.eyebrow[locale]}
          title={content.latest.title[locale]}
          description={content.latest.description[locale]}
          action={
            <Link href="/store?sort=newest" className="btn btn-secondary btn-sm">
              {locale === "fil" ? "Lahat ng bago" : "All latest"} <ArrowRight size={13} />
            </Link>
          }
        />
        <div className="grid-stack mt-10 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.length > 0 ? (
            products.map((product) => <ProductCard key={product.id} product={product} locale={locale} />)
          ) : (
            <div className="sm:col-span-2 lg:col-span-3">
              <EmptyProducts locale={locale} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function TrendingNiches({
  locale,
  content,
  categories,
}: {
  locale: Locale;
  content: SiteContent;
  categories: Category[];
}) {
  return (
    <section className="section">
      <div className="container-x">
        <SectionHeading
          eyebrow={content.categories.eyebrow[locale]}
          title={content.categories.title[locale]}
          description={content.categories.description[locale]}
        />
        <div className="grid-stack mt-10 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.length > 0 ? (
            categories.map((category) => (
              <Link
                key={category.id}
                href={`/store?category=${encodeURIComponent(category.slug)}`}
                className="group card-hover flex items-start justify-between gap-4 overflow-hidden rounded-2xl border border-line bg-card p-5"
              >
                <div className="min-w-0">
                  <p className="break-token font-[family-name:var(--font-display)] text-[14.5px] font-semibold tracking-[-0.02em] text-white">
                    {locale === "fil" && category.name_fil ? category.name_fil : category.name_en}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-faint">
                    {locale === "fil" && category.description_fil
                      ? category.description_fil
                      : category.description_en}
                  </p>
                </div>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/[0.08] text-faint transition-colors group-hover:border-orange-bright/60 group-hover:text-orange-light">
                  <ArrowUpRight size={13} />
                </span>
              </Link>
            ))
          ) : (
            <div className="sm:col-span-2 lg:col-span-3">
              <div className="surface px-6 py-10 text-center">
                <Layers className="mx-auto text-orange-bright" size={20} />
                <p className="mt-3 text-[14px] text-white">
                  {locale === "fil" ? "Wala pang naka-trending na niche" : "No trending niches selected yet"}
                </p>
                <p className="mt-1 text-[12.5px] text-muted">
                  {locale === "fil"
                    ? "Ang admin ang pumipili sa mga niche na ito sa admin dashboard."
                    : "The admin selects trending niches in the dashboard."}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function BonusSection({ locale, content }: { locale: Locale; content: SiteContent }) {
  return (
    <section className="section border-y border-white/[0.06] bg-ink-2">
      <div className="container-x">
        <div className="grid-stack items-start gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5 lg:sticky lg:top-[calc(var(--sticky-offset)+12px)]">
            <p className="eyebrow mb-3.5">{content.bonuses.eyebrow[locale]}</p>
            <h2 className="h2 text-white">{content.bonuses.title[locale]}</h2>
            <p className="lede mt-4">{content.bonuses.description[locale]}</p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-orange-bright/30 bg-orange/10 px-3.5 py-2">
              <Sparkles size={13} className="text-orange-light" />
              <span className="text-[11.5px] font-semibold text-orange-light">
                {locale === "fil" ? "Walang dagdag na bayad" : "No extra charge"}
              </span>
            </div>
          </div>
          <div className="grid-stack gap-4 sm:grid-cols-2 lg:col-span-7">
            {content.bonuses.items.map((item, index) => (
              <div key={item.number} className="card relative overflow-hidden p-6">
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-2 -top-5 font-[family-name:var(--font-display)] text-[86px] font-bold leading-none text-white/[0.035]"
                >
                  {item.number}
                </span>
                <div className="relative">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-orange-bright/25 bg-orange/12 text-orange-light">
                    {index === 0 ? <Gift size={17} /> : <PlayCircle size={17} />}
                  </span>
                  <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.16em] text-orange-bright">
                    Bonus {item.number}
                  </p>
                  <h3 className="mt-2 text-[17px] tracking-[-0.025em] text-white">{item.title[locale]}</h3>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{item.body[locale]}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function HowItWorks({
  locale,
  content,
  compact = false,
  showEyebrow = true,
}: {
  locale: Locale;
  content: SiteContent;
  compact?: boolean;
  showEyebrow?: boolean;
}) {
  return (
    <section className="section" id="how-it-works">
      <div className="container-x">
        <SectionHeading
          eyebrow={showEyebrow ? content.howItWorks.eyebrow[locale] : undefined}
          title={content.howItWorks.title[locale]}
          description={content.howItWorks.description[locale]}
        />
        <ol className={`mt-10 grid gap-3 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-4"}`}>
          {content.howItWorks.steps.map((step, index) => (
            <li
              key={index}
              className="group card-hover relative overflow-hidden rounded-2xl border border-line bg-card p-5"
            >
              <div className="flex items-center justify-between">
                <span className="font-[family-name:var(--font-display)] text-[10px] font-bold uppercase tracking-[0.16em] text-faint">
                  Step {String(index + 1).padStart(2, "0")}
                </span>
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/[0.09] text-[10.5px] font-bold text-orange-light transition-colors group-hover:border-orange-bright/50">
                  {index + 1}
                </span>
              </div>
              <h3 className="mt-4 text-[13.5px] leading-snug tracking-[-0.02em] text-white">{step.title[locale]}</h3>
              <p className="mt-1.5 text-[12px] leading-relaxed text-muted">{step.body[locale]}</p>
            </li>
          ))}
        </ol>
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-line bg-ink-2 px-4 py-3.5">
          <ListChecks size={15} className="mt-0.5 shrink-0 text-orange-bright" />
          <p className="text-[11.5px] leading-relaxed text-muted">
            {locale === "fil"
              ? "Hindi agad-agad ang delivery. Manu-manong sinusuri ang bayad at ipinapadala ang produkto sa iyong rehistradong Gmail. Tingnan ang Inbox, Spam, at Promotions."
              : "Delivery is not instant. Payments are reviewed manually, then the product is sent to your registered Gmail. Check Inbox, Spam, and Promotions."}
          </p>
        </div>
      </div>
    </section>
  );
}

export function WhyChooseUs({ locale, content }: { locale: Locale; content: SiteContent }) {
  const icons = [CircleDollarSign, Gift, Layers, ListChecks];
  return (
    <section className="section border-y border-white/[0.06] bg-ink-2">
      <div className="container-x">
        <SectionHeading
          eyebrow={content.why.eyebrow[locale]}
          title={content.why.title[locale]}
          description={content.why.description[locale]}
        />
        <div className="grid-stack mt-10 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {content.why.items.map((item, index) => {
            const Icon = icons[index % icons.length];
            return (
              <div key={index} className="card card-hover card-glow p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-orange-bright/25 bg-orange/10 text-orange-light">
                  <Icon size={16} />
                </span>
                <h3 className="mt-4 text-[14px] tracking-[-0.02em] text-white">{item.title[locale]}</h3>
                <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{item.body[locale]}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function FaqPreview({ locale, content, faqs }: { locale: Locale; content: SiteContent; faqs: Faq[] }) {
  return (
    <section className="section">
      <div className="container-x grid-stack gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-4">
          <p className="eyebrow mb-3.5">{content.faqPreview.eyebrow[locale]}</p>
          <h2 className="h2 text-white">{content.faqPreview.title[locale]}</h2>
          <p className="lede mt-4">{content.faqPreview.description[locale]}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <FaqPreviewFooter locale={locale} />
            <a
              href="https://discord.gg/JDd8y8dxzn"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost"
            >
              Discord
            </a>
          </div>
        </div>
        <div className="lg:col-span-8">
          {faqs.length > 0 ? (
            <FaqAccordion faqs={faqs} locale={locale} />
          ) : (
            <div className="card px-6 py-10 text-start text-[13px] text-muted">
              {locale === "fil" ? "Wala pang nailalathalang FAQ." : "No FAQs are published yet."}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function SampleVideoBadge({ locale }: { locale: Locale }) {
  return (
    <span className="badge badge-info">
      <PlayCircle size={9} /> {locale === "fil" ? "May sample video" : "Sample video"}
    </span>
  );
}

export function SecurityNote({ locale }: { locale: Locale }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-line bg-ink-2 px-3.5 py-3">
      <Lock size={13} className="mt-0.5 shrink-0 text-orange-bright" />
      <p className="text-[11.5px] leading-relaxed text-faint">
        {locale === "fil"
          ? "Pribado ang mga product file. Ipinapadala lamang ang mga ito sa rehistradong Gmail pagkatapos ma-verify ang bayad."
          : "Private product files. They are only sent to your registered Gmail after payment is verified."}
      </p>
    </div>
  );
}
