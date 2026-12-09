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

export function Hero({ locale, content, featured }: { locale: Locale; content: SiteContent; featured: Product[] }) {
  const showcase = featured.slice(0, 2);

  return (
    <section className="relative overflow-hidden border-b border-line/60">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[#050505]" />
        <div
          className="absolute -top-40 right-[-10%] h-[560px] w-[560px] rounded-full opacity-70 blur-[110px]"
          style={{ background: "radial-gradient(circle, rgba(112,40,232,0.28), transparent 65%)" }}
        />
        <div
          className="absolute -bottom-56 left-[-15%] h-[520px] w-[520px] rounded-full opacity-50 blur-[120px]"
          style={{ background: "radial-gradient(circle, rgba(139,92,246,0.18), transparent 65%)" }}
        />
        <svg className="absolute inset-x-0 bottom-0 h-[420px] w-full opacity-[0.55]" viewBox="0 0 1440 420" fill="none" preserveAspectRatio="none">
          <path d="M-40 360C260 300 520 220 760 250C1010 282 1140 350 1490 300" stroke="url(#hero-line)" strokeWidth="1" />
          <path d="M-40 400C300 330 560 260 820 292C1080 324 1200 384 1490 340" stroke="url(#hero-line-2)" strokeWidth="1" />
          <defs>
            <linearGradient id="hero-line" x1="0" y1="0" x2="1440" y2="0">
              <stop stopColor="#7028E8" stopOpacity="0" />
              <stop offset="0.45" stopColor="#8B5CF6" stopOpacity="0.55" />
              <stop offset="1" stopColor="#7028E8" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="hero-line-2" x1="0" y1="0" x2="1440" y2="0">
              <stop stopColor="#7028E8" stopOpacity="0" />
              <stop offset="0.6" stopColor="#C4B5FD" stopOpacity="0.25" />
              <stop offset="1" stopColor="#7028E8" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="container-x relative">
        <div className="grid items-center gap-14 py-16 md:py-20 lg:grid-cols-12 lg:gap-10 lg:py-24">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-5">{content.hero.eyebrow[locale]}</p>
            <h1 className="h1 text-white">
              {content.hero.titleTop[locale]}{" "}
              <span className="relative inline-block text-lilac">
                {content.hero.titleHighlight[locale]}
                <svg aria-hidden className="absolute -bottom-2 left-0 h-3 w-full" viewBox="0 0 300 12" fill="none" preserveAspectRatio="none">
                  <path d="M2 9C70 3 150 2 298 6" stroke="url(#underline)" strokeWidth="2.5" strokeLinecap="round" />
                  <defs>
                    <linearGradient id="underline" x1="0" y1="0" x2="300" y2="0">
                      <stop stopColor="#7028E8" />
                      <stop offset="0.7" stopColor="#A78BFA" />
                      <stop offset="1" stopColor="#7028E8" stopOpacity="0.2" />
                    </linearGradient>
                  </defs>
                </svg>
              </span>
            </h1>
            <p className="lede mt-6 max-w-xl">{content.hero.description[locale]}</p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/store" className="btn btn-primary btn-lg">
                {content.hero.primaryLabel[locale]} <ArrowRight size={16} />
              </Link>
              <Link href="/how-it-works" className="btn btn-secondary btn-lg">
                {content.hero.secondaryLabel[locale]}
              </Link>
            </div>

            <div className="mt-10 max-w-lg">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-faint">{content.hero.includedTitle[locale]}</p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-3">
                {content.hero.included.map((item, index) => (
                  <li key={index} className="flex items-start gap-2 rounded-xl border border-line/70 bg-[#0b0910]/70 px-3 py-2.5">
                    {index === 0 ? (
                      <FileText size={14} className="mt-0.5 shrink-0 text-purple-bright" />
                    ) : index === 1 ? (
                      <Gift size={14} className="mt-0.5 shrink-0 text-purple-bright" />
                    ) : (
                      <PlayCircle size={14} className="mt-0.5 shrink-0 text-purple-bright" />
                    )}
                    <span className="text-[11.5px] font-medium leading-snug text-muted">{item.title[locale]}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <div className="relative mx-auto max-w-[460px]">
              <div
                aria-hidden
                className="absolute -inset-6 rounded-[32px] opacity-60 blur-2xl"
                style={{ background: "radial-gradient(circle at 30% 20%, rgba(112,40,232,0.3), transparent 65%)" }}
              />
              <div className="relative overflow-hidden rounded-[24px] border border-[#342a47] bg-[#0d0b13] shadow-[0_40px_120px_-50px_rgba(112,40,232,0.7)]">
                <div className="flex items-center justify-between border-b border-line/80 px-4 py-3">
                  <div className="flex items-center gap-1.5" aria-hidden>
                    <span className="h-2 w-2 rounded-full bg-[#3a2f4c]" />
                    <span className="h-2 w-2 rounded-full bg-[#3a2f4c]" />
                    <span className="h-2 w-2 rounded-full bg-[#3a2f4c]" />
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-faint">MasterLabX Library</span>
                </div>

                {showcase.length > 0 ? (
                  <div className="space-y-3 p-4">
                    {showcase.map((product) => (
                      <Link
                        key={product.id}
                        href={`/product/${product.slug}`}
                        className="group flex gap-3 rounded-xl border border-line/80 bg-[#121019] p-2.5 transition-colors hover:border-[#46385f]"
                      >
                        <div className="relative h-[74px] w-[132px] shrink-0 overflow-hidden rounded-lg bg-[#0a0810]">
                          {product.banner_path ? (
                            <ProductBanner path={product.banner_path} alt={product.banner_alt || product.name} />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <img src="/brand/masterlabx-wordmark.png" alt="MasterLabX" className="h-5 w-auto opacity-60" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1 py-1">
                          <p className="truncate text-[12.5px] font-semibold text-white">
                            {locale === "fil" && product.name_fil ? product.name_fil : product.name}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-faint">
                            <Gift size={10} className="text-purple-bright" /> Masterprompt
                            <span className="text-[#3a3247]">·</span>
                            <Video size={10} className="text-purple-bright" /> Video guide
                          </p>
                          <p className="mt-1.5 text-[12px] font-bold text-lilac">
                            {product.is_free
                              ? t(locale, "common.free")
                              : product.price_php !== null
                                ? `₱${Number(product.price_php).toLocaleString("en-PH")}`
                                : `$${Number(product.price_usd).toFixed(2)}`}
                          </p>
                        </div>
                      </Link>
                    ))}
                    <div className="flex items-center justify-between rounded-xl border border-dashed border-[#322a40] px-3 py-2.5">
                      <span className="text-[11px] text-faint">
                        {locale === "fil" ? "Bagong Claude Skills bawat linggo" : "New Claude Skills added regularly"}
                      </span>
                      <Link href="/store" className="text-[11px] font-semibold text-lilac hover:text-white">
                        {t(locale, "nav.store")} →
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="p-5">
                    <div className="flex items-center gap-3">
                      <img src="/brand/masterlabx-wordmark.png" alt="MasterLabX" className="h-8 w-auto" />
                      <span className="badge badge-purple">Claude Skills</span>
                    </div>
                    <div className="mt-5 space-y-3">
                      {[
                        { icon: FileText, title: locale === "fil" ? "Claude Skill file" : "Claude Skill file", body: locale === "fil" ? "Handa nang i-import sa workflow mo." : "Ready to add to your workflow." },
                        { icon: Gift, title: "Masterprompt", body: locale === "fil" ? "Bonus na prompt, kasama sa bayad." : "Bonus prompt, included in the price." },
                        { icon: PlayCircle, title: "Video guide", body: locale === "fil" ? "Pribadong walkthrough pagkatapos ng delivery." : "Private walkthrough after delivery." },
                      ].map((item) => (
                        <div key={item.title} className="flex items-start gap-3 rounded-xl border border-line/80 bg-[#121019] p-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[rgba(112,40,232,0.14)] text-purple-bright">
                            <item.icon size={15} />
                          </span>
                          <div>
                            <p className="text-[12.5px] font-semibold text-white">{item.title}</p>
                            <p className="text-[11px] leading-snug text-faint">{item.body}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 rounded-xl border border-dashed border-[#322a40] px-3 py-2.5 text-center">
                      <p className="text-[11px] text-faint">
                        {locale === "fil" ? "Nag-aantay ng unang paglalathala ng produkto." : "Waiting for the first product to be published."}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="absolute -bottom-5 -left-4 hidden rounded-2xl border border-[#3a2f50] bg-[#0f0c16] px-4 py-3 shadow-2xl sm:block">
                <p className="flex items-center gap-2 text-[11px] font-semibold text-white">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[rgba(52,211,153,0.14)] text-emerald-300">
                    <BadgeCheck size={11} />
                  </span>
                  {locale === "fil" ? "Manu-manong sinusuri ang bayad" : "Manually verified payments"}
                </p>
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
    <section className="border-b border-line/60 bg-[#08070c]">
      <div className="container-x py-9">
        <div className="grid gap-2 divide-line/60 sm:grid-cols-2 sm:divide-x lg:grid-cols-4">
          <StatCard value={stats.ordersValue} label={stats.ordersLabel[locale]} />
          {showRating ? (
            <StatCard value={`${stats.ratingValue}/5`} label={stats.ratingLabel[locale]} accent />
          ) : (
            <StatCard
              value={locale === "fil" ? "Hindi pa na-verify" : "Not yet verified"}
              label={stats.ratingLabel[locale]}
              accent
            />
          )}
          <StatCard value={stats.verificationValue} label={stats.verificationLabel[locale]} />
          <StatCard value={stats.filesValue} label={stats.filesLabel[locale]} />
        </div>
        <p className="mt-6 max-w-3xl text-[11.5px] leading-relaxed text-faint">{stats.note[locale]}</p>
      </div>
    </section>
  );
}

export function FeaturedProducts({ locale, content, products }: { locale: Locale; content: SiteContent; products: Product[] }) {
  return (
    <section className="section">
      <div className="container-x">
        <SectionHeading
          eyebrow={content.featured.eyebrow[locale]}
          title={content.featured.title[locale]}
          description={content.featured.description[locale]}
          action={
            <Link href="/store" className="btn btn-secondary btn-sm">
              {t(locale, "common.exploreStore")} <ArrowRight size={14} />
            </Link>
          }
        />
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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

export function LatestProducts({ locale, content, products }: { locale: Locale; content: SiteContent; products: Product[] }) {
  if (!content.latest.enabled) return null;
  return (
    <section className="section border-y border-line/60 bg-[#08070c]">
      <div className="container-x">
        <SectionHeading
          eyebrow={content.latest.eyebrow[locale]}
          title={content.latest.title[locale]}
          description={content.latest.description[locale]}
          action={
            <Link href="/store?sort=newest" className="btn btn-secondary btn-sm">
              {locale === "fil" ? "Lahat ng bago" : "All latest"} <ArrowRight size={14} />
            </Link>
          }
        />
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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

export function TrendingNiches({ locale, content, categories }: { locale: Locale; content: SiteContent; categories: Category[] }) {
  return (
    <section className="section">
      <div className="container-x">
        <SectionHeading
          eyebrow={content.categories.eyebrow[locale]}
          title={content.categories.title[locale]}
          description={content.categories.description[locale]}
        />
        <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.length > 0 ? (
            categories.map((category) => (
              <Link
                key={category.id}
                href={`/store?category=${encodeURIComponent(category.slug)}`}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-card px-5 py-4 transition-colors hover:border-[#46385f] hover:bg-[#15121f]"
              >
                <div className="min-w-0">
                  <p className="truncate font-[family-name:var(--font-display)] text-[15px] font-semibold text-white">
                    {locale === "fil" && category.name_fil ? category.name_fil : category.name_en}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-[12px] text-faint">
                    {locale === "fil" && category.description_fil ? category.description_fil : category.description_en}
                  </p>
                </div>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-faint transition-colors group-hover:border-purple-bright group-hover:text-lilac">
                  <ArrowUpRight size={14} />
                </span>
              </Link>
            ))
          ) : (
            <div className="sm:col-span-2 lg:col-span-3">
              <div className="surface px-6 py-10 text-center">
                <Layers className="mx-auto text-purple-bright" size={22} />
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
    <section className="section border-y border-line/60 bg-[#08070c]">
      <div className="container-x">
        <div className="grid items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow mb-3">{content.bonuses.eyebrow[locale]}</p>
            <h2 className="h2 text-white">{content.bonuses.title[locale]}</h2>
            <p className="lede mt-4">{content.bonuses.description[locale]}</p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[rgba(139,92,246,0.35)] bg-[rgba(112,40,232,0.1)] px-3.5 py-2.5">
              <Sparkles size={14} className="text-lilac" />
              <span className="text-[12px] font-semibold text-lilac">
                {locale === "fil" ? "Walang dagdag na bayad" : "No extra charge"}
              </span>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {content.bonuses.items.map((item, index) => (
              <div key={item.number} className="card relative overflow-hidden p-6">
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-3 -top-6 font-[family-name:var(--font-display)] text-[92px] font-bold leading-none text-[#1c1628]"
                >
                  {item.number}
                </span>
                <div className="relative">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[rgba(139,92,246,0.32)] bg-[rgba(112,40,232,0.12)] text-lilac">
                    {index === 0 ? <Gift size={18} /> : <PlayCircle size={18} />}
                  </span>
                  <p className="mt-5 text-[10.5px] font-bold uppercase tracking-[0.16em] text-purple-bright">BONUS {item.number}</p>
                  <h3 className="mt-2 text-[18px] text-white">{item.title[locale]}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted">{item.body[locale]}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function HowItWorks({ locale, content, compact = false }: { locale: Locale; content: SiteContent; compact?: boolean }) {
  return (
    <section className="section" id="how-it-works">
      <div className="container-x">
        <SectionHeading
          eyebrow={content.howItWorks.eyebrow[locale]}
          title={content.howItWorks.title[locale]}
          description={content.howItWorks.description[locale]}
        />
        <ol className={`mt-10 grid gap-3 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-4"}`}>
          {content.howItWorks.steps.map((step, index) => (
            <li key={index} className="group relative overflow-hidden rounded-2xl border border-line bg-card p-5 transition-colors hover:border-[#423552]">
              <div className="flex items-center justify-between">
                <span className="font-[family-name:var(--font-display)] text-[11px] font-bold uppercase tracking-[0.16em] text-faint">
                  Step {String(index + 1).padStart(2, "0")}
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-line text-[11px] font-bold text-lilac">
                  {index + 1}
                </span>
              </div>
              <h3 className="mt-4 text-[14.5px] leading-snug text-white">{step.title[locale]}</h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{step.body[locale]}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-line bg-[#0b0910] px-4 py-3.5">
          <ListChecks size={16} className="mt-0.5 shrink-0 text-purple-bright" />
          <p className="text-[12px] leading-relaxed text-muted">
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
    <section className="section border-y border-line/60 bg-[#08070c]">
      <div className="container-x">
        <SectionHeading eyebrow={content.why.eyebrow[locale]} title={content.why.title[locale]} description={content.why.description[locale]} />
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {content.why.items.map((item, index) => {
            const Icon = icons[index % icons.length];
            return (
              <div key={index} className="card card-hover p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[rgba(139,92,246,0.3)] bg-[rgba(112,40,232,0.1)] text-lilac">
                  <Icon size={18} />
                </span>
                <h3 className="mt-4 text-[15px] text-white">{item.title[locale]}</h3>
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
      <div className="container-x grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="eyebrow mb-3">{content.faqPreview.eyebrow[locale]}</p>
          <h2 className="h2 text-white">{content.faqPreview.title[locale]}</h2>
          <p className="lede mt-4">{content.faqPreview.description[locale]}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <FaqPreviewFooter locale={locale} />
            <a href="https://discord.gg/JDd8y8dxzn" target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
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
      <PlayCircle size={10} /> {locale === "fil" ? "May sample video" : "Sample video"}
    </span>
  );
}

export function SecurityNote({ locale }: { locale: Locale }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-line bg-[#0b0910] px-3.5 py-3">
      <Lock size={14} className="mt-0.5 shrink-0 text-purple-bright" />
      <p className="text-[11.5px] leading-relaxed text-faint">
        {locale === "fil"
          ? "Pribado ang mga product file. Ipinapadala lamang ang mga ito sa rehistradong Gmail pagkatapos ma-verify ang bayad."
          : "Private product files. They are only sent to your registered Gmail after payment is verified."}
      </p>
    </div>
  );
}
